import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../app.ts';
import { openDatabase } from '../db/client.ts';

// Cada teste usa um banco novo em memória, sem tocar no data/app.db.
let app: ReturnType<typeof createApp>;

beforeEach(() => {
  app = createApp(openDatabase(':memory:'));
});

function createAccount(name: string, description = '') {
  return request(app).post('/api/accounts').send({ name, description });
}

describe('GET /api/accounts', () => {
  it('lista as contas em ordem de criação', async () => {
    await createAccount('AdOps', 'Primeira');
    await createAccount('TechOps');

    const response = await request(app).get('/api/accounts');

    expect(response.status).toBe(200);
    expect(response.body).toEqual([
      { id: 1, name: 'AdOps', description: 'Primeira' },
      { id: 2, name: 'TechOps', description: '' },
    ]);
  });
});

describe('POST /api/accounts', () => {
  it('cria a conta e remove espaços das pontas', async () => {
    const response = await createAccount('  AdOps  ', '  Descrição  ');

    expect(response.status).toBe(201);
    expect(response.body).toEqual({ id: 1, name: 'AdOps', description: 'Descrição' });
  });

  it('exige o nome', async () => {
    const response = await createAccount('   ');

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Informe o nome da conta.');
  });

  it('respeita os limites de tamanho', async () => {
    expect((await createAccount('a'.repeat(20))).status).toBe(201);
    expect((await createAccount('b'.repeat(21))).status).toBe(400);
    expect((await createAccount('Conta', 'c'.repeat(41))).status).toBe(400);
  });

  it('recusa campos que não são texto', async () => {
    const response = await request(app).post('/api/accounts').send({ name: 123 });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Nome e descrição devem ser texto.');
  });

  it('não aceita nome repetido, mesmo com outra caixa', async () => {
    await createAccount('AdOps');
    const response = await createAccount('adops');

    expect(response.status).toBe(409);
    expect(response.body.message).toBe('Já existe uma conta com esse nome.');
  });

  it('responde 400 em JSON quando o corpo é inválido', async () => {
    const response = await request(app)
      .post('/api/accounts')
      .set('Content-Type', 'application/json')
      .send('{ inválido');

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Requisição inválida.');
  });
});

describe('PUT /api/accounts/:id', () => {
  it('edita a conta', async () => {
    await createAccount('AdOps');

    const response = await request(app)
      .put('/api/accounts/1')
      .send({ name: 'AdOps Brasil', description: 'Nova' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ id: 1, name: 'AdOps Brasil', description: 'Nova' });
  });

  it('permite mudar só a caixa do próprio nome', async () => {
    await createAccount('adops');

    const response = await request(app).put('/api/accounts/1').send({ name: 'AdOps' });

    expect(response.status).toBe(200);
    expect(response.body.name).toBe('AdOps');
  });

  it('não aceita o nome de outra conta', async () => {
    await createAccount('AdOps');
    await createAccount('TechOps');

    const response = await request(app).put('/api/accounts/2').send({ name: 'ADOPS' });

    expect(response.status).toBe(409);
  });

  it('responde 404 para conta inexistente ou id inválido', async () => {
    for (const id of ['99', 'abc', '0', '1.5']) {
      const response = await request(app).put(`/api/accounts/${id}`).send({ name: 'X' });

      expect(response.status).toBe(404);
      expect(response.body.message).toBe('Conta não encontrada.');
    }
  });
});

describe('DELETE /api/accounts/:id', () => {
  it('exclui a conta', async () => {
    await createAccount('AdOps');

    const response = await request(app).delete('/api/accounts/1');

    expect(response.status).toBe(204);
    expect((await request(app).get('/api/accounts')).body).toEqual([]);
  });

  it('responde 404 se a conta não existe', async () => {
    const response = await request(app).delete('/api/accounts/1');

    expect(response.status).toBe(404);
  });
});

describe('app', () => {
  it('responde 404 em JSON para rota inexistente', async () => {
    const response = await request(app).get('/api/nada');

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Rota não encontrada.');
  });

  it('não envia o header x-powered-by', async () => {
    const response = await request(app).get('/api/health');

    expect(response.headers['x-powered-by']).toBeUndefined();
  });
});
