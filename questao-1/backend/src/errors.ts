// Erro esperado da API: o middleware de erro responde com este status e esta mensagem.
export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
