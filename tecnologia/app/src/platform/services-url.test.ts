import config, { SERVICES_URL } from '../../app.config';

it('the light has its address even without the EAS variable (development server)', () => {
  expect(config.extra?.servicesUrl).toBe(process.env.PORPHY_SERVICES_URL || SERVICES_URL);
  expect(SERVICES_URL).toMatch(/^https:\/\/luz-\d+\.southamerica-west1\.run\.app$/);
});
