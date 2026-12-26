// An error with an HTTP status code. errorHandler turns it into a JSON response.
export class ApiError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields; // optional: { fieldName: 'what is wrong' }
  }
}
