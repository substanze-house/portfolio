export function allowRequest(key:string, now?:number, limit?:number):boolean;
export function validOrigin(origin:string|null, requestUrl:string):boolean;
export function validMessages(value:unknown):boolean;
export function boundedBody(request:Request, limit:number):Promise<Uint8Array<ArrayBuffer>>;
