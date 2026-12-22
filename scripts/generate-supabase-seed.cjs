// Generate repeatable starter-data SQL without needing a live Supabase project.
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  module._compile(output, filename);
};
const data = require('../src/lib/data/initial-data.ts');
const quote = value => "'" + JSON.stringify(value).replaceAll("'", "''") + "'";
const tables = [
  ['categories', data.INITIAL_CATEGORIES],
  ['suppliers', data.INITIAL_SUPPLIERS],
  ['products', data.INITIAL_PRODUCTS],
  ['articles', data.INITIAL_ARTICLES],
  ['rfqs', data.INITIAL_RFQS],
];
const statements = ['-- Apply after the schema migration. Existing rows are never overwritten.', 'BEGIN;'];
for (const [table, rows] of tables) {
  for (const row of rows) {
    const { category, supplier, ...record } = row;
    statements.push(`INSERT INTO public.${table} SELECT * FROM jsonb_populate_record(NULL::public.${table}, ${quote(record)}::jsonb) ON CONFLICT (id) DO NOTHING;`);
  }
}
statements.push(`INSERT INTO public.site_settings (id, key, value) VALUES ('main', 'main', ${quote(data.INITIAL_SITE_SETTINGS)}::jsonb) ON CONFLICT (key) DO NOTHING;`, 'COMMIT;');
fs.writeFileSync('supabase/seed.sql', statements.join('\n') + '\n');
