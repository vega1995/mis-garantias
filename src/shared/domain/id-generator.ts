export interface IdGenerator {
  /** Genera un UUID para una entidad nueva. */
  generate(): string;
}
