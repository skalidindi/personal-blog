import { init, captureException } from "@sentry/react";
init({
  dsn: "https://620ff5a127918c6960fc283f8d1bcca6@o4507139431792640.ingest.us.sentry.io/4512082842681344",
  dataCollection: {},
});
export const capture = captureException;
