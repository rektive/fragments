const { randomUUID } = require('crypto');
const contentType = require('content-type');
const MarkdownIt = require('markdown-it');
const {
  readFragment,
  writeFragment,
  readFragmentData,
  writeFragmentData,
  listFragments,
  deleteFragment,
} = require('./data');

const md = new MarkdownIt();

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
      return type.startsWith('text/') || type === 'application/json';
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
    if (this.mimeType === 'text/markdown') {
      return ['text/markdown', 'text/html'];
    }
    return [this.mimeType];
  }

  async convertData(data, targetType) {
    if (targetType === this.mimeType) {
      return { data, contentType: this.type };
    }
    if (this.mimeType === 'text/markdown' && targetType === 'text/html') {
      const html = md.render(data.toString());
      return { data: Buffer.from(html), contentType: 'text/html; charset=utf-8' };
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
