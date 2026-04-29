import { Hono } from 'hono';
import { drizzle} from 'drizzle-orm/d1';
import { eq} from 'drizzle-orm'; // 所有的操作符都在這裡
import * as schema from './defined/schema';
import * as DTOConvert from './defined/DTOConvert';
import * as joinEnitiy from './defined/joinEnitiy';
type Bindings = {
  DB: D1Database;
};

const app = new Hono<{ Bindings: Bindings }>();
// 獲取所有溫室
app.get('/api/greenhouses', async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const result = DTOConvert.Greenhouse.toDtoList(await db.select().from(schema.greenhouses).all());
  return c.json(result);
});

// 根據溫室編號獲取所有床位
app.get('/api/beds', async (c) => {
  const greenhouseId:number = parseInt(c.req.query('greenhouseId') as string);
  const db = drizzle(c.env.DB, { schema });
  const result = DTOConvert.Bed.toDtoList(await db.select().from(schema.plantBeds).where(eq(schema.plantBeds.greenhouseId, greenhouseId)).all());
  return c.json(result);
});

// 根據床位編號獲取所有批次
app.get('/api/batches', async (c) => {
  const bedId:number = parseInt(c.req.query('bedId') as string);
  const db = drizzle(c.env.DB, { schema });
  const result = DTOConvert.Batch.toDtoList(await db.select(joinEnitiy.BatchListFields).from(schema.plantBatches)
    .innerJoin(schema.varieties, eq(schema.plantBatches.varietyId, schema.varieties.id))
    .where(eq(schema.plantBatches.plantBedId, bedId)).all());
  return c.json(result);
});

// 根據批次編號獲取批次詳情
app.get('/api/batchDetail', async (c) => {
  const batchId:number = parseInt(c.req.query('batchId') as string);
  const db = drizzle(c.env.DB, { schema });
  var data = await db.select(joinEnitiy.BatchDetailFields).from(schema.plantBatches)
    .innerJoin(schema.varieties, eq(schema.plantBatches.varietyId, schema.varieties.id))
    .where(eq(schema.plantBatches.id, batchId)).get();
  if(data)
  {
    const result = DTOConvert.BatchDetail.toDto(data);
    return c.json(result);
  }
  else
  {
    return c.json({ error: "Batch not found" }, 404);
  }
});

// 根據訂單編號獲取訂單詳情
app.get('/api/orderDetail', async (c) => {
  const orderId:number = parseInt(c.req.query('orderId') as string);
  const db = drizzle(c.env.DB, { schema });
    var data = await db.select(joinEnitiy.InvoicesWithVarietyNameFields).from(schema.invoices)
    .innerJoin(schema.varieties, eq(schema.invoices.varietyId, schema.varieties.id))
    .where(eq(schema.invoices.id, orderId)).get();
  if(data)
  {
    const result = DTOConvert.Order.toDto(data);
    return c.json(result);
  }
  else
  {
    return c.json({ error: "Order not found" }, 404);
  }
});
export default app;