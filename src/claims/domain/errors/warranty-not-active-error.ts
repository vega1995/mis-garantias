export class WarrantyNotActiveError extends Error {
  constructor() {
    super('Solo se puede abrir un reclamo mientras la garantía esté vigente.');
    this.name = 'WarrantyNotActiveError';
  }
}
