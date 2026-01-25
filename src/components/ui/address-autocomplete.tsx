"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

// MVP: Ce composant est désactivé pour le moment
// Pour le réactiver:
// 1. Activer "Maps JavaScript API" et "Places API" dans Google Cloud Console
// 2. Ajouter la clé API dans .env.local: NEXT_PUBLIC_GOOGLE_PLACES_API_KEY=ta_clé
// 3. Décommenter l'import dans src/app/(protected)/settings/page.tsx

export interface AddressComponents {
  address: string;
  city: string;
  postalCode: string;
  country: string;
  fullAddress: string;
}

interface AddressAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onAddressSelect: (components: AddressComponents) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

// Singleton pour le chargement du script Google Places
let googleScriptPromise: Promise<void> | null = null;

function loadGooglePlacesScript(apiKey: string): Promise<void> {
  // Si le script est déjà chargé
  if (window.google?.maps?.places) {
    return Promise.resolve();
  }

  // Si le chargement est déjà en cours, retourner la même promesse
  if (googleScriptPromise) {
    return googleScriptPromise;
  }

  googleScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      // Attendre que l'API soit vraiment disponible
      const checkReady = () => {
        if (window.google?.maps?.places) {
          resolve();
        } else {
          setTimeout(checkReady, 50);
        }
      };
      checkReady();
    };

    script.onerror = () => {
      googleScriptPromise = null;
      reject(new Error("Failed to load Google Places script"));
    };

    document.head.appendChild(script);
  });

  return googleScriptPromise;
}

export function AddressAutocomplete({
  value,
  onChange,
  onAddressSelect,
  placeholder = "Rechercher une adresse...",
  className,
  disabled,
}: AddressAutocompleteProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const extractAddressComponents = useCallback(
    (place: google.maps.places.PlaceResult): AddressComponents => {
      const components: AddressComponents = {
        address: "",
        city: "",
        postalCode: "",
        country: "",
        fullAddress: place.formatted_address || "",
      };

      if (!place.address_components) {
        return components;
      }

      let streetNumber = "";
      let route = "";

      for (const component of place.address_components) {
        const types = component.types;

        if (types.includes("street_number")) {
          streetNumber = component.long_name;
        }
        if (types.includes("route")) {
          route = component.long_name;
        }
        if (types.includes("locality") || types.includes("administrative_area_level_2")) {
          if (!components.city) {
            components.city = component.long_name;
          }
        }
        if (types.includes("postal_code")) {
          components.postalCode = component.long_name;
        }
        if (types.includes("country")) {
          components.country = component.long_name;
        }
      }

      // Construire l'adresse de rue
      if (streetNumber && route) {
        components.address = `${streetNumber} ${route}`;
      } else if (route) {
        components.address = route;
      } else if (streetNumber) {
        components.address = streetNumber;
      }

      return components;
    },
    []
  );

  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY;

    if (!apiKey) {
      setError("Clé API Google Places non configurée");
      return;
    }

    // Ne pas réinitialiser si déjà configuré
    if (autocompleteRef.current) {
      return;
    }

    loadGooglePlacesScript(apiKey)
      .then(() => {
        if (!inputRef.current || autocompleteRef.current) return;

        // Créer l'autocomplete
        autocompleteRef.current = new google.maps.places.Autocomplete(
          inputRef.current,
          {
            types: ["address"],
            componentRestrictions: { country: ["fr", "be", "ch", "ca", "lu", "mc"] },
            fields: ["address_components", "formatted_address"],
          }
        );

        // Écouter la sélection
        autocompleteRef.current.addListener("place_changed", () => {
          const place = autocompleteRef.current?.getPlace();
          if (place) {
            const components = extractAddressComponents(place);
            onChange(components.address);
            onAddressSelect(components);
          }
        });

        setIsReady(true);
      })
      .catch((err) => {
        console.error("Erreur chargement Google Places:", err);
        setError("Impossible de charger Google Places");
      });

    return () => {
      if (autocompleteRef.current) {
        google.maps.event.clearInstanceListeners(autocompleteRef.current);
        autocompleteRef.current = null;
      }
    };
  }, [extractAddressComponents, onChange, onAddressSelect]);

  // Si erreur, afficher un input normal
  if (error) {
    return (
      <div className="relative">
        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-kaika-slate-400" />
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={cn("pl-12", className)}
          disabled={disabled}
        />
      </div>
    );
  }

  return (
    <div className="relative">
      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-kaika-slate-400 z-10" />
      <Input
        ref={inputRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={isReady ? placeholder : "Chargement..."}
        className={cn("pl-12", className)}
        disabled={disabled || !isReady}
        autoComplete="off"
      />
    </div>
  );
}
