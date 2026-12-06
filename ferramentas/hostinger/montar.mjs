// Monta a pasta que vai para a Hostinger: só a Vitrine pública (o Painel continua no Firebase).
//
//   node ferramentas/hostinger/montar.mjs [https://dominio-do-site]
//
// Gera hostinger/public_html (o conteúdo vai para a pasta public_html da hospedagem) e
// hostinger/3demix-hostinger.zip (para enviar e extrair pelo Gerenciador de Arquivos).
// O domínio, se informado, entra no endereço da imagem de compartilhamento (og:image).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ORIGEM = path.join(RAIZ, 'public');
const SAIDA = path.join(RAIZ, 'hostinger');
const DESTINO = path.join(SAIDA, 'public_html');
const PACOTE = path.join(SAIDA, '3demix-hostinger.zip');
const DOMINIO_NO_FIREBASE = 'https://meumundo3d.web.app';

// O que a Vitrine usa. Arquivos do Painel (index.html, app.js, sw.js...) ficam de fora.
const ARQUIVOS = ['vitrine.css', 'vitrine.js', 'vitrine-core.js', 'vitrine-mesa.js', 'firebase-config.js', 'default-images.js'];
const PASTAS = ['marca'];

// Equivale às regras do site "meumundo3d" no firebase.json: qualquer endereço abre a Vitrine,
// e a página, o CSS e o JS dela são sempre revalidados.
const HTACCESS = String.raw`DirectoryIndex index.html
Options -Indexes

RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
# Arquivo que falta (imagem, fonte, script) responde 404 em vez da página: assim o erro aparece.
RewriteCond %{REQUEST_URI} !\.[A-Za-z0-9]+$
RewriteRule ^ /index.html [L]

<IfModule mod_headers.c>
  <FilesMatch "^(index\.html|vitrine.*\.(js|css))$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
</IfModule>
`;

const dominio = (process.argv[2] || '').replace(/\/+$/, '');
if (dominio && !/^https:\/\/[a-z0-9.-]+$/i.test(dominio)) {
  console.error('[hostinger] Domínio inválido. Use o formato https://www.exemplo.com.br');
  process.exit(1);
}

console.log('[hostinger] Montando a pasta de envio em', DESTINO);
// Esvazia em vez de apagar a pasta: um terminal ou o Explorer aberto nela impede a remoção.
fs.mkdirSync(DESTINO, { recursive: true });
for (const item of fs.readdirSync(DESTINO)) fs.rmSync(path.join(DESTINO, item), { recursive: true, force: true });
fs.rmSync(PACOTE, { force: true });
for (const arquivo of ARQUIVOS) fs.copyFileSync(path.join(ORIGEM, arquivo), path.join(DESTINO, arquivo));
for (const pasta of PASTAS) fs.cpSync(path.join(ORIGEM, pasta), path.join(DESTINO, pasta), { recursive: true });

let pagina = fs.readFileSync(path.join(ORIGEM, 'vitrine.html'), 'utf8');
if (dominio) pagina = pagina.replaceAll(DOMINIO_NO_FIREBASE, dominio);
fs.writeFileSync(path.join(DESTINO, 'index.html'), pagina);
fs.writeFileSync(path.join(DESTINO, '.htaccess'), HTACCESS);

const itens = fs.readdirSync(DESTINO, { recursive: true, withFileTypes: true }).filter((item) => item.isFile());
console.log(`[hostinger] ${itens.length} arquivos copiados`);

if (process.platform === 'win32') {
  // -Force no Get-ChildItem para o .htaccess entrar no pacote.
  execFileSync('powershell', ['-NoProfile', '-Command',
    `Compress-Archive -Path (Get-ChildItem -Force -LiteralPath '${DESTINO}').FullName -DestinationPath '${PACOTE}' -Force`]);
  console.log('[hostinger] Pacote pronto:', PACOTE);
} else {
  console.log('[hostinger] Pacote .zip só é gerado no Windows; envie o conteúdo da pasta.');
}
if (!dominio) console.log(`[hostinger] Sem domínio informado: a imagem de compartilhamento segue apontando para ${DOMINIO_NO_FIREBASE}`);
