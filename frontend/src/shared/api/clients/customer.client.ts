import { createHttpClient } from './create-http-client';

export const customerClient = createHttpClient({ context: 'customer' });
