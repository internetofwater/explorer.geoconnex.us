export class HttpError extends Error {
    constructor(
        readonly status: number,
        readonly path: string,
        readonly requestId?: string
    ) {
        super(`HTTP ${status}`);
    }
}
