export class Scope {
  constructor(name, parent = null) {
    this.name = name;
    this.parent = parent;
    this.symbols = new Map();
  }

  declare(name, value) {
    if (this.symbols.has(name)) {
      throw new Error(`Duplicate declaration: ${name}`);
    }

    this.symbols.set(name, value);
  }

  resolve(name) {
    if (this.symbols.has(name)) {
      return {
        name,
        value: this.symbols.get(name),
        scope: this.name,
      };
    }

    if (this.parent) {
      return this.parent.resolve(name);
    }

    return null;
  }
}
