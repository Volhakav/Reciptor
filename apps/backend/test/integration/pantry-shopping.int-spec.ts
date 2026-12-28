import { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, prisma, registerUser, resetDatabase } from '../helpers/app';

describe('Products, pantry, preferences and shopping list', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(async () => {
    await app.close();
    await prisma.$disconnect();
  });
  beforeEach(resetDatabase);

  describe('products and pantry', () => {
    it('creates a custom product, finds it by search, and does not duplicate it', async () => {
      const { agent } = await registerUser(app);

      const first = await agent.post('/products').send({ name: 'Dragon fruit' });
      const second = await agent.post('/products').send({ name: 'Dragon fruit' });
      expect(first.body.isCustom).toBe(true);
      expect(second.body.id).toBe(first.body.id);

      const found = await agent.get('/products?q=dragon');
      expect(found.body.map((p: { name: string }) => p.name)).toEqual(['Dragon fruit']);
      expect((await agent.get('/products?q=d')).body).toEqual([]); // needs 2+ characters
    });

    it('adds, updates and removes a pantry item; adding twice updates instead of duplicating', async () => {
      const { agent } = await registerUser(app);
      const { body: product } = await agent.post('/products').send({ name: 'Rice' });

      const added = await agent
        .post('/pantry')
        .send({ productId: product.id, amount: 500, unit: 'g', notes: 'basmati' });
      expect(added.status).toBe(201);
      await agent.post('/pantry').send({ productId: product.id, amount: 750, unit: 'g' });

      const list = (await agent.get('/pantry')).body;
      expect(list).toHaveLength(1);
      expect(list[0]).toMatchObject({ amount: 750, unit: 'g', product: { name: 'Rice' } });

      const patched = await agent.patch(`/pantry/${list[0].id}`).send({ amount: 250, unit: 'kg' });
      expect(patched.body).toMatchObject({ amount: 250, unit: 'kg' });

      expect((await agent.delete(`/pantry/${list[0].id}`)).status).toBe(200);
      expect((await agent.get('/pantry')).body).toEqual([]);
    });

    it('validates the pantry payload', async () => {
      const { agent } = await registerUser(app);
      const { body: product } = await agent.post('/products').send({ name: 'Rice' });
      expect((await agent.post('/pantry').send({ productId: product.id, amount: -1 })).status).toBe(
        400,
      );
      expect(
        (await agent.post('/pantry').send({ productId: product.id, amount: 'abc' })).status,
      ).toBe(400);
      expect(
        (await agent.post('/pantry').send({ productId: '00000000-0000-0000-0000-000000000000' }))
          .status,
      ).toBe(404);
    });

    it('keeps pantries private: another user cannot edit or delete an item', async () => {
      const owner = await registerUser(app);
      const stranger = await registerUser(app);
      const { body: product } = await owner.agent.post('/products').send({ name: 'Rice' });
      const item = (await owner.agent.post('/pantry').send({ productId: product.id, amount: 1 }))
        .body;

      expect([403, 404]).toContain(
        (await stranger.agent.patch(`/pantry/${item.id}`).send({ amount: 99 })).status,
      );
      expect([403, 404]).toContain((await stranger.agent.delete(`/pantry/${item.id}`)).status);
      expect((await stranger.agent.get('/pantry')).body).toEqual([]);
      expect((await owner.agent.get('/pantry')).body[0].amount).toBe(1);
    });
  });

  describe('preferences', () => {
    it('creates empty defaults, saves changes and returns them', async () => {
      const { agent } = await registerUser(app);

      expect((await agent.get('/preferences')).body).toMatchObject({
        dietType: null,
        allergens: [],
        excludedIngredients: [],
        cuisinePreferences: [],
      });

      await agent.put('/preferences').send({
        dietType: 'vegan',
        allergens: ['gluten', 'nuts'],
        excludedIngredients: ['cilantro'],
        cuisinePreferences: ['italian', 'thai'],
      });
      expect((await agent.get('/preferences')).body).toMatchObject({
        dietType: 'vegan',
        allergens: ['gluten', 'nuts'],
        excludedIngredients: ['cilantro'],
        cuisinePreferences: ['italian', 'thai'],
      });
    });

    it('rejects values of the wrong type', async () => {
      const { agent } = await registerUser(app);
      expect((await agent.put('/preferences').send({ allergens: 'gluten' })).status).toBe(400);
    });

    it('keeps preferences per user', async () => {
      const a = await registerUser(app);
      const b = await registerUser(app);
      await a.agent.put('/preferences').send({ dietType: 'keto' });
      expect((await b.agent.get('/preferences')).body.dietType).toBeNull();
    });
  });

  describe('shopping list', () => {
    it('starts with an empty default list', async () => {
      const { agent } = await registerUser(app);
      const { body } = await agent.get('/shopping-list');
      expect(body.name).toBe('Moja lista zakupów');
      expect(body.items).toEqual([]);
    });

    it('merges the same product + unit by summing amounts, but not different units', async () => {
      const { agent } = await registerUser(app);
      await agent.post('/shopping-list/items').send({ productName: 'Milk', amount: 1, unit: 'l' });
      await agent.post('/shopping-list/items').send({ productName: 'milk', amount: 2, unit: 'l' });
      await agent
        .post('/shopping-list/items')
        .send({ productName: 'Milk', amount: 500, unit: 'ml' });

      const { items } = (await agent.get('/shopping-list')).body;
      expect(items).toHaveLength(2);
      expect(items.find((i: { unit: string }) => i.unit === 'l').amount).toBe(3);
      expect(items.find((i: { unit: string }) => i.unit === 'ml').amount).toBe(500);
    });

    it('rejects an empty product name', async () => {
      const { agent } = await registerUser(app);
      expect((await agent.post('/shopping-list/items').send({ productName: '   ' })).status).toBe(
        400,
      );
    });

    it('toggles an item as bought', async () => {
      const { agent } = await registerUser(app);
      const item = (
        await agent.post('/shopping-list/items').send({ productName: 'Eggs', amount: 6 })
      ).body;

      await agent.patch(`/shopping-list/items/${item.id}/toggle`);
      expect((await agent.get('/shopping-list')).body.items[0].checked).toBe(true);
      await agent.patch(`/shopping-list/items/${item.id}/toggle`);
      expect((await agent.get('/shopping-list')).body.items[0].checked).toBe(false);
    });

    it('moves a bought item into the pantry and removes it from the list', async () => {
      const { agent } = await registerUser(app);
      const item = (
        await agent
          .post('/shopping-list/items')
          .send({ productName: 'Flour', amount: 1, unit: 'kg' })
      ).body;

      const moved = await agent.post(`/shopping-list/items/${item.id}/move-to-pantry`);
      expect(moved.status).toBe(201);

      expect((await agent.get('/shopping-list')).body.items).toEqual([]);
      const pantry = (await agent.get('/pantry')).body;
      expect(pantry).toHaveLength(1);
      expect(pantry[0]).toMatchObject({ amount: 1, unit: 'kg', product: { name: 'Flour' } });
    });

    it('moves every row that the list shows as one', async () => {
      const { agent } = await registerUser(app);
      const milk = { productName: 'Milk', amount: 1, unit: 'l' };
      const first = (await agent.post('/shopping-list/items').send(milk)).body;
      // A bought row is not merged on add, so this creates a second one.
      await agent.patch(`/shopping-list/items/${first.id}/toggle`);
      await agent.post('/shopping-list/items').send(milk);
      const shown = (await agent.get('/shopping-list')).body.items;
      expect(shown).toHaveLength(1);
      expect(shown[0].amount).toBe(2);

      await agent.post(`/shopping-list/items/${shown[0].id}/move-to-pantry`);

      expect((await agent.get('/shopping-list')).body.items).toEqual([]);
      expect((await agent.get('/pantry')).body[0]).toMatchObject({ amount: 2, unit: 'l' });
    });

    it('adds to the quantity already in the pantry, converting g/kg', async () => {
      const { agent } = await registerUser(app);
      const { body: product } = await agent.post('/products').send({ name: 'Flour' });
      await agent.post('/pantry').send({ productId: product.id, amount: 500, unit: 'g' });
      const item = (
        await agent
          .post('/shopping-list/items')
          .send({ productName: 'flour', amount: 1, unit: 'kg' })
      ).body;

      expect((await agent.post(`/shopping-list/items/${item.id}/move-to-pantry`)).status).toBe(201);

      const pantry = (await agent.get('/pantry')).body;
      expect(pantry).toHaveLength(1);
      expect(pantry[0]).toMatchObject({ amount: 1500, unit: 'g' });
    });

    it('changes nothing when the units cannot be added together', async () => {
      const { agent } = await registerUser(app);
      const { body: product } = await agent.post('/products').send({ name: 'Milk' });
      await agent.post('/pantry').send({ productId: product.id, amount: 1, unit: 'l' });
      const item = (
        await agent
          .post('/shopping-list/items')
          .send({ productName: 'Milk', amount: 2, unit: 'pcs' })
      ).body;

      expect((await agent.post(`/shopping-list/items/${item.id}/move-to-pantry`)).status).toBe(409);

      expect((await agent.get('/shopping-list')).body.items).toHaveLength(1);
      expect((await agent.get('/pantry')).body[0]).toMatchObject({ amount: 1, unit: 'l' });
    });

    it('removes a single item and clears the whole list', async () => {
      const { agent } = await registerUser(app);
      const a = (await agent.post('/shopping-list/items').send({ productName: 'A' })).body;
      await agent.post('/shopping-list/items').send({ productName: 'B' });

      await agent.delete(`/shopping-list/items/${a.id}`);
      expect((await agent.get('/shopping-list')).body.items).toHaveLength(1);

      await agent.delete('/shopping-list');
      expect((await agent.get('/shopping-list')).body.items).toEqual([]);
    });

    it('keeps lists private: another user cannot touch an item', async () => {
      const owner = await registerUser(app);
      const stranger = await registerUser(app);
      const item = (await owner.agent.post('/shopping-list/items').send({ productName: 'Secret' }))
        .body;

      expect((await stranger.agent.delete(`/shopping-list/items/${item.id}`)).status).toBe(404);
      expect((await stranger.agent.patch(`/shopping-list/items/${item.id}/toggle`)).status).toBe(
        404,
      );
      expect((await stranger.agent.get('/shopping-list')).body.items).toEqual([]);
      expect((await owner.agent.get('/shopping-list')).body.items).toHaveLength(1);
    });
  });
});
