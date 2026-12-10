const fs = require('node:fs');
const path = require('node:path');
const { parse } = require('@babel/parser');
const { PrismaClient } = require('@prisma/client');
const dotenv = require('dotenv');

const root = path.resolve(__dirname, '../..');
dotenv.config({ path: path.join(__dirname, '../.env') });

const prisma = new PrismaClient();

function astFor(relativePath) {
  const source = fs.readFileSync(path.join(root, relativePath), 'utf8');
  return parse(source, { sourceType: 'module', plugins: ['jsx'] });
}

function walk(node, visit) {
  if (!node || typeof node !== 'object') return;
  visit(node);
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) value.forEach((child) => walk(child, visit));
    else if (value && typeof value === 'object') walk(value, visit);
  }
}

function evaluate(node) {
  if (!node) return undefined;
  if (node.type === 'StringLiteral' || node.type === 'NumericLiteral' || node.type === 'BooleanLiteral') return node.value;
  if (node.type === 'NullLiteral') return null;
  if (node.type === 'UnaryExpression' && node.operator === '-') return -evaluate(node.argument);
  if (node.type === 'TemplateLiteral' && node.expressions.length === 0) return node.quasis[0].value.cooked;
  if (node.type === 'ArrayExpression') return node.elements.map(evaluate);
  if (node.type === 'JSXElement') return node.openingElement.name.name;
  if (node.type === 'ObjectExpression') {
    return Object.fromEntries(node.properties
      .filter((property) => property.type === 'ObjectProperty')
      .map((property) => {
        const key = property.key.name ?? property.key.value;
        return [key, evaluate(property.value)];
      }));
  }
  return undefined;
}

function variable(relativePath, name) {
  let value;
  walk(astFor(relativePath), (node) => {
    if (node.type === 'VariableDeclarator' && node.id.type === 'Identifier' && node.id.name === name) {
      value = evaluate(node.init);
    }
  });
  if (!Array.isArray(value)) throw new Error(`Could not read static list "${name}" from ${relativePath}`);
  return value;
}

function initialStateArray(relativePath) {
  let value;
  walk(astFor(relativePath), (node) => {
    if (node.type === 'CallExpression' && node.callee.type === 'Identifier' && node.callee.name === 'useState' && node.arguments[0]?.type === 'ArrayExpression') {
      value = evaluate(node.arguments[0]);
    }
  });
  if (!Array.isArray(value)) throw new Error(`Could not read static state from ${relativePath}`);
  return value;
}

async function seedMissing(label, delegate, rows, select, keyOf) {
  const existingRows = await delegate.findMany({ select });
  const existingKeys = new Set(existingRows.map(keyOf));
  const missing = rows.filter((row) => !existingKeys.has(keyOf(row)));
  if (missing.length) await delegate.createMany({ data: missing });
  console.log(`${label}: imported ${missing.length}; kept ${existingRows.length} existing record(s)`);
}

async function main() {
  const blogsOnly = process.argv.includes('--blogs-only');
  const testimonialsOnly = process.argv.includes('--testimonials-only');
  const projects = variable('src/Components/Site/Works.jsx', 'projects').map((item, sortOrder) => ({
    title: item.title,
    description: item.description || '',
    category: item.category,
    status: item.status,
    imageUrl: item.image?.startsWith('http') ? item.image : `/assets/${item.image}`,
    gallery: (item.images || []).map((image) => image.startsWith('http') ? image : `/assets/${image}`),
    techs: item.techs || [],
    liveUrl: item.liveUrl || null,
    featured: sortOrder < 4,
    featuredOrder: sortOrder,
    sortOrder,
  }));

  const services = variable('src/Components/Site/Services.jsx', 'services').map((item, sortOrder) => ({
    name: item.title,
    description: item.desc,
    icon: item.icon || 'FaCode',
    category: 'Serviços',
    shortDescription: item.short,
    features: item.features || [],
    accent: item.accent,
    sortOrder,
  }));

  const experiences = variable('src/Components/Site/Experience.jsx', 'experienceData').map(({ id, ...item }, sortOrder) => ({ ...item, sortOrder }));
  const education = variable('src/Components/Site/Experience.jsx', 'educationData').map(({ id, ...item }, sortOrder) => ({ ...item, sortOrder }));
  const skills = variable('src/Components/Site/Skills.jsx', 'DEFAULT_SKILLS').map(({ id, ...item }, sortOrder) => ({
    ...item,
    iconUrl: item.iconUrl || null,
    placement: item.placement || 'static',
    sortOrder,
  }));
  const testimonials = initialStateArray('src/Components/Site/testemonials.jsx').map((item, sortOrder) => ({
    name: item.name,
    company: item.company,
    role: item.role,
    text: item.text,
    avatarUrl: item.avatar,
    rating: item.rating,
    sortOrder,
  }));
  const blogs = variable('src/Components/Site/Blogs.jsx', 'blogs').map((item) => ({
    title: item.title,
    author: item.author,
    category: item.category,
    imageUrl: item.image,
    glyph: item.glyph,
    gradient: item.gradient,
    excerpt: item.excerpt,
    content: item.content,
    date: new Date(`${item.date}T12:00:00.000Z`),
    readTime: item.readTime,
  }));

  if (!blogsOnly && !testimonialsOnly) {
    const categoryNames = [...new Set(projects.map((project) => project.category))];
    let categoryCount = await prisma.projectCategory.count();
    for (const name of categoryNames) {
      const exists = await prisma.projectCategory.findFirst({ where: { name: { equals: name, mode: 'insensitive' } } });
      if (exists) continue;
      if (categoryCount >= 5) throw new Error('The static content needs more than the allowed five project categories.');
      await prisma.projectCategory.create({ data: { name, sortOrder: categoryCount } });
      categoryCount += 1;
    }

    await seedMissing('Projects', prisma.project, projects, { title: true }, (item) => item.title);
    await seedMissing('Services', prisma.service, services, { name: true }, (item) => item.name);
    await seedMissing('Experiences', prisma.experience, experiences, { title: true }, (item) => item.title);
    await seedMissing('Education', prisma.education, education, { course: true }, (item) => item.course);
    await seedMissing('Skills', prisma.skill, skills, { name: true }, (item) => item.name);
  }
  if (!blogsOnly) await seedMissing('Testimonials', prisma.testimonial, testimonials, { name: true, company: true }, (item) => `${item.name}::${item.company}`);
  if (!testimonialsOnly) await seedMissing('Blogs', prisma.blog, blogs, { title: true }, (item) => item.title);

  if (blogsOnly || testimonialsOnly) return;
  const settings = await prisma.siteSetting.upsert({
    where: { id: 'site' },
    create: { id: 'site', name: 'Geraldo Chin', email: 'geeraldochin@gmail.com' },
    update: {},
  });
  if (!settings.name || !settings.email) {
    await prisma.siteSetting.update({
      where: { id: 'site' },
      data: {
        ...(!settings.name ? { name: 'Geraldo Chin' } : {}),
        ...(!settings.email ? { email: 'geeraldochin@gmail.com' } : {}),
      },
    });
  }
  console.log('Profile: filled any empty public name/email fields');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
