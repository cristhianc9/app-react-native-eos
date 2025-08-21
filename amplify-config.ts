import { Amplify } from 'aws-amplify';
import amplifyconfig from './amplifyconfiguration.json';

Amplify.configure({
    API: {
        GraphQL: {
            endpoint: amplifyconfig.aws_appsync_graphqlEndpoint,
            region: amplifyconfig.aws_appsync_region,
            defaultAuthMode: amplifyconfig.aws_appsync_authenticationType as any,
            apiKey: amplifyconfig.aws_appsync_apiKey,
        },
    },
});