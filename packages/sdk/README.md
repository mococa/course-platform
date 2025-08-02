# SDK

Collection of functions that can be used to interact with the back-end server, handling API authorization, requests and responses.

---

All function are strictly typed and use the models defined in the `@course/models` package.

## Usage

```ts
import { SDK } from '@course/sdk';

const sdk = new SDK({  
  baseUrl: 'https://api.example.com',
});

// on login and receive session token:
sdk.authencation.setSessionToken('your-session-token');

// list user courses
sdk.courses.listCourses().then(courses => {
  console.log(courses);
});
```