import { createHttpClient } from './create-http-client';

export const adminClient = createHttpClient({ context: 'admin' });
