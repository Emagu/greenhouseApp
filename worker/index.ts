import { Hono } from 'hono';
import { drizzle} from 'drizzle-orm/d1';
import { eq} from 'drizzle-orm'; // 所有的操作符都在這裡
import * as schema from './defined/schema';
import * as DTOConvert from './defined/DTOConvert';
import * as joinEnitiy from './defined/joinEnitiy';
import * as DTO from '../DTO/schema';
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

app.get('/api/varieties', async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const result = DTOConvert.Variety.toDtoList(await db.select().from(schema.varieties).all());
  return c.json(result);
});

app.post('/api/createBatch', async (c) => {
  const db = drizzle(c.env.DB, { schema });

  const createData: DTO.CreateData = await c.req.json();
  try
  {
    const result = await db.insert(schema.plantBatches).values({
      plantBedId: createData.plantBedId,
      bedOrder: 0,
      rootId: 0,
      isNode: true,
      varietyId: createData.varietyId,
      currentQuantity: createData.qty,
      receivingDate: createData.receivingDate,
      size: createData.size,
    }).run();
    if(result)
    {
      return c.json({ success: true }, 200);
    }
    else
    {
      return c.json({ error: "Failed to create batch" }, 500);
    }
  }
  catch(e)
  {
    console.error("Error creating batch:", e);
    return c.json({ error: "Internal server error" }, 500);
  }
});

export default app;