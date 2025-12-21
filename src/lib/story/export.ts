export function downloadTextFile(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Export PDF “sans dépendance” : on ouvre une fenêtre dédiée,
 * on injecte du HTML imprimable, puis on lance `print()`.
 *
 * Note UX: le navigateur affichera le dialogue d’impression / “Enregistrer en PDF”.
 */
export function exportHtmlToPdfViaPrintWindow(opts: { title: string; html: string }) {
  const win = window.open("", "_blank");
  if (!win) {
    alert("Le bloqueur de fenêtres surgissantes empêche l'export PDF. Veuillez l'autoriser pour ce site.");
    return;
  }

  win.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>${opts.title}</title>
        <style>
          @page { size: A4; margin: 0; }
          body {
            font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
            color: #1f2937;
            background: white;
            line-height: 1.5;
            margin: 0;
            padding: 0;
          }
          .page {
            padding: 2cm;
            min-height: 29.7cm;
          }
          h1 { 
            font-family: serif; 
            font-size: 24pt; 
            color: #111827; 
            margin-bottom: 30px;
            border-bottom: 2px solid #f3f4f6;
            padding-bottom: 15px;
          }
          h2 { font-size: 18pt; margin-top: 0; }
          strong { color: #374151; font-weight: 600; }
          @media print {
            body { background: none; }
            .page { padding: 2cm; }
          }
        </style>
      </head>
      <body>
        <div class="page">
          <h1>${opts.title}</h1>
          ${opts.html}
        </div>
        <script>
          // On attend que les polices et le contenu soient chargés
          window.onload = () => {
            setTimeout(() => {
              window.print();
              // On ne ferme pas la fenêtre immédiatement pour laisser le temps à l'aperçu de s'afficher
            }, 500);
          };
        </script>
      </body>
    </html>
  `);
  win.document.close();
}



