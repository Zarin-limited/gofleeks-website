/** Don't tell visitors which framework serves the site. */
export default defineNitroPlugin((app) => {
  app.hooks.hook('render:response', (response) => {
    delete response.headers?.['x-powered-by']
  })
})
