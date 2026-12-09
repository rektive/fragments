const { randomUUID } = require('crypto');
const contentType = require('content-type');
const MarkdownIt = require('markdown-it');
const yaml = require('js-yaml');
const sharp = require('sharp');
const {
  readFragment,
  writeFragment,
  readFragmentData,
  writeFragmentData,
  listFragments,
  deleteFragment,
} = require('./data');

const md = new MarkdownIt();

const validTypes = [
  'text/plain',
  'text/markdown',
  'text/html',
  'text/csv',
  'application/json',
  'application/yaml',
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/avif',
];

const imageTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif'];

function csvToJson(csvText) {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) {
    return '[]';
  }
  const headers = lines[0].split(',').map((h) => h.trim());
  const rows = lines.slice(1).map((line) => {
    const values = line.split(',').map((v) => v.trim());
    const obj = {};
    headers.forEach((header, idx) => {
      obj[header] = values[idx] !== undefined ? values[idx] : '';
    });
    return obj;
  });
  return JSON.stringify(rows);
}

class Fragment {
  constructor({ id, ownerId, created, updated, type, size = 0 }) {
    if (!ownerId || !type) {
      throw new Error('ownerId and type are required');
    }
    if (typeof size !== 'number' || size < 0) {
      throw new Error('size must be a non-negative number');
    }
    if (!Fragment.isSupportedType(type)) {
      throw new Error(`Unsupported type: ${type}`);
    }

    this.id = id || randomUUID();
    this.ownerId = ownerId;
    this.created = created || new Date().toISOString();
    this.updated = updated || new Date().toISOString();
    this.type = type;
    this.size = size;
  }

  static isSupportedType(value) {
    try {
      const { type } = contentType.parse(value);
      return validTypes.includes(type);
    } catch {
      return false;
    }
  }

  get mimeType() {
    const { type } = contentType.parse(this.type);
    return type;
  }

  get isText() {
    return this.mimeType.startsWith('text/');
  }

  get formats() {
    switch (this.mimeType) {
      case 'text/plain':
        return ['text/plain'];
      case 'text/markdown':
        return ['text/markdown', 'text/html', 'text/plain'];
      case 'text/html':
        return ['text/html', 'text/plain'];
      case 'text/csv':
        return ['text/csv', 'text/plain', 'application/json'];
      case 'application/json':
        return ['application/json', 'application/yaml', 'text/plain'];
      case 'application/yaml':
        return ['application/yaml', 'application/json', 'text/plain'];
      default:
        if (imageTypes.includes(this.mimeType)) {
          return imageTypes;
        }
        return [this.mimeType];
    }
  }

  async convertData(data, targetType) {
    if (targetType === this.mimeType) {
      return { data, contentType: this.type };
    }

    if (!this.formats.includes(targetType)) {
      throw new Error(`Cannot convert ${this.mimeType} to ${targetType}`);
    }

    if (this.mimeType === 'text/markdown') {
      if (targetType === 'text/html') {
        const html = md.render(data.toString());
        return { data: Buffer.from(html), contentType: 'text/html; charset=utf-8' };
      }
      if (targetType === 'text/plain') {
        const plain = md.render(data.toString()).replace(/<[^>]*>/g, '');
        return { data: Buffer.from(plain), contentType: 'text/plain; charset=utf-8' };
      }
    }

    if (this.mimeType === 'text/html' && targetType === 'text/plain') {
      const plain = data.toString().replace(/<[^>]*>/g, '');
      return { data: Buffer.from(plain), contentType: 'text/plain; charset=utf-8' };
    }

    if (this.mimeType === 'text/csv') {
      if (targetType === 'text/plain') {
        return { data, contentType: 'text/plain; charset=utf-8' };
      }
      if (targetType === 'application/json') {
        const jsonStr = csvToJson(data.toString());
        return { data: Buffer.from(jsonStr), contentType: 'application/json; charset=utf-8' };
      }
    }

    if (this.mimeType === 'application/json') {
      if (targetType === 'text/plain') {
        return { data, contentType: 'text/plain; charset=utf-8' };
      }
      if (targetType === 'application/yaml') {
        const yamlStr = yaml.dump(JSON.parse(data.toString()));
        return { data: Buffer.from(yamlStr), contentType: 'application/yaml; charset=utf-8' };
      }
    }

    if (this.mimeType === 'application/yaml') {
      if (targetType === 'text/plain') {
        return { data, contentType: 'text/plain; charset=utf-8' };
      }
      if (targetType === 'application/json') {
        const jsonStr = JSON.stringify(yaml.load(data.toString()));
        return { data: Buffer.from(jsonStr), contentType: 'application/json; charset=utf-8' };
      }
    }

    if (imageTypes.includes(this.mimeType) && imageTypes.includes(targetType)) {
      const format = targetType.split('/')[1];
      const converted = await sharp(data).toFormat(format).toBuffer();
      return { data: converted, contentType: targetType };
    }

    throw new Error(`Cannot convert ${this.mimeType} to ${targetType}`);
  }

  async save() {
    this.updated = new Date().toISOString();
    return writeFragment(this);
  }

  async getData() {
    return readFragmentData(this.ownerId, this.id);
  }

  async setData(data) {
    if (!Buffer.isBuffer(data)) {
      throw new Error('data must be a Buffer');
    }
    this.size = data.length;
    this.updated = new Date().toISOString();
    await this.save();
    return writeFragmentData(this.ownerId, this.id, data);
  }

  static async byId(ownerId, id) {
    const data = await readFragment(ownerId, id);
    if (!data) {
      throw new Error(`Fragment ${id} not found`);
    }
    return new Fragment(data);
  }

  static async byUser(ownerId, expand = false) {
    const fragments = await listFragments(ownerId, expand);
    if (expand) {
      return fragments.map((fragment) => new Fragment(fragment));
    }
    return fragments;
  }

  static async delete(ownerId, id) {
    return deleteFragment(ownerId, id);
  }
}

module.exports.Fragment = Fragment;
