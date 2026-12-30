export class SchemaOperationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SchemaOperationError";
  }
}
