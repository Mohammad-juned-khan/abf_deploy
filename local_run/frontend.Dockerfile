# Same as Fronted_code/Dockerfile, but calls the local backend, and source files missing
# from this copy become visible placeholders (inside the image only) so the rest can build.
FROM node:18 AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
COPY <<'EOF' /tmp/placeholders.cjs
const fs = require('fs'), path = require('path');
const exts = ['', '.js', '.jsx', '.json', '/index.js', '/index.jsx'];
const files = fs.readdirSync('src', { recursive: true }).filter(f => /\.jsx?$/.test(f));
let n = 0;
for (const f of files) {
  const file = path.join('src', f);
  const code = fs.readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  for (const m of code.matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)) {
    const target = path.join(path.dirname(file), m[1]);
    if (exts.some(e => fs.existsSync(target + e) && fs.statSync(target + e).isFile())) continue;
    const name = path.basename(target);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target + '.jsx', /Slice$/.test(name)
      ? 'export default (state = {}) => state;\n'
      : `import { Outlet } from 'react-router-dom';
export default function Missing() {
  return <div style={{ padding: 24 }}><p style={{ padding: 16, border: '1px solid #d97706', background: '#fffbeb', color: '#92400e' }}>
    Page missing from this copy of the source: ${target}.jsx</p><Outlet /></div>;
}\n`);
    console.log('PLACEHOLDER ' + target); n++;
  }
}
console.log('PLACEHOLDER total ' + n);
EOF
RUN node /tmp/placeholders.cjs
ENV VITE_BASE_URL=http://localhost:8001
RUN npm run build
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
