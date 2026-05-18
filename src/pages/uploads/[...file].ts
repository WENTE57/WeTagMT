import fs from 'node:fs';
import path from 'node:path';

export async function get({ params }) {
  const filePath = Array.isArray(params.file) ? params.file.join(path.sep) : params.file;
  if (!filePath || filePath.includes('..')) {
    return new Response('Ruta no válida', { status: 400 });
  }

  const publicPath = path.resolve(process.cwd(), 'public', 'uploads', filePath);
  if (!publicPath.startsWith(path.resolve(process.cwd(), 'public', 'uploads'))) {
    return new Response('Acceso no autorizado', { status: 403 });
  }

  if (!fs.existsSync(publicPath)) {
    return new Response('Archivo no encontrado', { status: 404 });
  }

  const data = fs.readFileSync(publicPath);
  const ext = path.extname(publicPath).toLowerCase();
  const types = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml'
  };

  const contentType = types[ext] || 'application/octet-stream';
  return new Response(data, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000'
    }
  });
}
