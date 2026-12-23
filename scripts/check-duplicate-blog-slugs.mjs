import fs from 'node:fs';
import ts from 'typescript';
const slugs = new Map();
for (const file of ['src/data/blog/posts.ts','src/data/blog/keyword-posts.ts','src/data/blog/feature-guide-posts.ts']) {
  const source = ts.createSourceFile(file,fs.readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true);
  function visit(node) {
    if(ts.isObjectLiteralExpression(node)) {
      const slug=node.properties.find(p=>p.name?.getText(source)==='slug')?.initializer?.text;
      if(slug) slugs.set(slug,[...(slugs.get(slug)||[]),file]);
    }
    ts.forEachChild(node,visit);
  }
  visit(source);
}
const duplicates=[...slugs].filter(([,files])=>files.length>1);
console.log('Unique slugs',slugs.size,'duplicate slugs',duplicates.length);
for(const [slug,files] of duplicates) console.log(slug,files.join(', '));
if(duplicates.length) process.exitCode=1;
