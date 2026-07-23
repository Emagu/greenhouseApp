import { Hono } from 'hono';
import { drizzle} from 'drizzle-orm/d1';
import { eq, and, desc, ne} from 'drizzle-orm'; // 所有的操作符都在這裡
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
    .where(and(eq(schema.plantBatches.plantBedId, bedId), eq(schema.plantBatches.isNode, true)))
    .orderBy(desc(schema.plantBatches.bedOrder))
    .all());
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
      progressType: "進貨",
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


app.post('/api/spliteBatch', async (c) => {
  const db = drizzle(c.env.DB, { schema });

  const SpliteData: DTO.SpliteData = await c.req.json();
  const oldRecord = await db.select().from(schema.plantBatches).where(eq(schema.plantBatches.id, SpliteData.id)).get();
  if(oldRecord == null)
  {
    return c.json({ error: "Batch not found" }, 404);
  }
  
  let newRecord : typeof schema.plantBatches.$inferInsert = {
    plantBedId: SpliteData.plantBedId,
    bedOrder: 0,
    rootId: oldRecord.rootId == 0 ? oldRecord.id : oldRecord.rootId,
    isNode: true,
    varietyId: oldRecord.varietyId,
    currentQuantity: SpliteData.newQty,
    receivingDate: oldRecord.receivingDate,
    progressType: SpliteData.progressType,
    size: ''
  };

  oldRecord.currentQuantity -= SpliteData.newQty;
  if(oldRecord.currentQuantity < 0)
  {
    oldRecord.currentQuantity = 0;
    oldRecord.isNode = false;
  }
  else
  {
    oldRecord.isNode = true;
  }


  if(SpliteData.progressType == "出瓶" && oldRecord.size == "瓶苗")
  {
    newRecord.size = "1.7吋";
    newRecord.flaskExitDate = SpliteData.progressDate;
    newRecord.flaskExitQuantity = SpliteData.newQty;
  }
  else if(SpliteData.progressType == "翻2.5吋" && oldRecord.size == "1.7吋")
  {
    newRecord.size = "2.5吋";
    newRecord.replant1Date = SpliteData.progressDate;
    newRecord.replant1Quantity = SpliteData.newQty;
  }
  else if(SpliteData.progressType == "翻3吋" && oldRecord.size == "2.5吋")
  {
    newRecord.size = "3吋";
    newRecord.replant2Date = SpliteData.progressDate;
    newRecord.replant2Quantity = SpliteData.newQty;
  }
  else if(SpliteData.progressType == "翻3.5吋" && oldRecord.size == "3吋")
  {
    newRecord.size = "3.5吋";
    newRecord.replant2Date = SpliteData.progressDate;
    newRecord.replant2Quantity = SpliteData.newQty;
  }
  else if(SpliteData.progressType == "搬家" || SpliteData.progressType == "盤點")
  {
    newRecord.size = oldRecord.size;
  }
  else
  {
    return c.json({ error: "Invalid progress type" }, 400);
  }
  
  try
  {
    await db.batch([
      db.insert(schema.plantBatches).values(newRecord),
      db.update(schema.plantBatches)
        .set({ isNode: oldRecord.isNode, currentQuantity: oldRecord.currentQuantity })
        .where(eq(schema.plantBatches.id, oldRecord.id))
    ]);

    return c.json({ success: true }, 200);
  }
  catch(error:any)
  {
    if (error.cause) {
      console.error("🔍 驅動底層真正原因 (Cause):", error.cause);
      // 如果是物件，轉成字串看得更清楚
      console.error("詳細 JSON:", JSON.stringify(error.cause, null, 2));
    }
    console.error("Error creating batch:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

app.get('/api/getBatchByRootId', async (c) => {
  const rootId = parseInt(c.req.query('rootId') as string);
  const batchId = parseInt(c.req.query('batchId') as string);
  const db = drizzle(c.env.DB, { schema });
  const result = DTOConvert.Batch.toDtoList(
                  await db.select(joinEnitiy.BatchListFields).from(schema.plantBatches)
                          .innerJoin(schema.varieties, eq(schema.plantBatches.varietyId, schema.varieties.id))
                          .where(and(eq(schema.plantBatches.rootId, rootId), ne(schema.plantBatches.id, batchId)))
                          .orderBy(desc(schema.plantBatches.id))
                        .all());
  return c.json(result);
});

export default app;