import { Hono } from 'hono';
import { drizzle, DrizzleD1Database} from 'drizzle-orm/d1';
import { eq, and, desc} from 'drizzle-orm'; // 所有的操作符都在這裡
import * as schema from './defined/schema';
import * as DTOConvert from './defined/DTOConvert';
import * as joinEnitiy from './defined/joinEnitiy';
import * as DTO from '../DTO/schema';
import * as Enum from "../DTO/Enums";

type Env = {
  Bindings: {
    DB: D1Database
  },
  Variables: {
    db: DrizzleD1Database<typeof schema>
  }
};

const app = new Hono<Env>();
app.use(async (c, next)=> {
  const db = drizzle(c.env.DB, { schema })
  c.set("db", db);
  await next();
});

// 獲取所有溫室
app.get('/api/greenhouses', async (c) => {
  const db = c.var.db;
  const result = DTOConvert.Greenhouse.toDtoList(await db.select().from(schema.greenhouses).all());
  return c.json(result);
});

// 根據溫室編號獲取所有床位
app.get('/api/beds', async (c) => {
  const greenhouseId:number = parseInt(c.req.query('greenhouseId') as string);
  const db = c.var.db;
  const result = DTOConvert.Bed.toDtoList(await db.select().from(schema.plantBeds).where(eq(schema.plantBeds.greenhouseId, greenhouseId)).all());
  return c.json(result);
});

// 根據床位編號獲取所有批次
app.get('/api/batches', async (c) => {
  const bedId:number = parseInt(c.req.query('bedId') as string);
  const db = c.var.db;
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
  const db = c.var.db;
  var data = await db.query.plantBatches.findFirst({
    where: (fields, {eq})=> eq(fields.id, batchId),
    ...joinEnitiy.BatchDetalRelationConfig
  });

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


app.post('/api/createBatch', async (c) => {
  const db = c.var.db;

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
      receivingCount: createData.qty,
      progressType: Enum.ProgressType.Rev,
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
  const db = c.var.db;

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
    progressType: SpliteData.progressType,
    size: '',
    receivingDate: oldRecord.receivingDate,
    receivingCount: oldRecord.receivingCount,
    flaskExitDate: oldRecord.flaskExitDate,
    flaskExitQuantity: oldRecord.flaskExitQuantity,
    replant1Date: oldRecord.replant1Date,
    replant1Quantity: oldRecord.replant1Quantity,
    replant2Date: oldRecord.replant2Date,
    replant2Quantity: oldRecord.replant2Quantity
  };

  //確認數量
  if(SpliteData.newQty > oldRecord.currentQuantity)
  {
    return c.json({ error: "輸入的新數量超過現有數量" }, 400);
  }

  if(SpliteData.oldQty > oldRecord.currentQuantity)
  {
    return c.json({ error: "輸入的新數量超過現有數量" }, 400);
  }

  if(SpliteData.progressType == Enum.ProgressType.To17 && oldRecord.size == Enum.BatchSize.Size0)
  {
    newRecord.size = Enum.BatchSize.Size17;
    newRecord.flaskExitDate = SpliteData.progressDate;
    newRecord.flaskExitQuantity = SpliteData.newQty;
    oldRecord.currentQuantity -= SpliteData.newQty;
    checkIsNode(oldRecord, SpliteData);
  }
  else if(SpliteData.progressType == Enum.ProgressType.To25 && oldRecord.size == Enum.BatchSize.Size17)
  {
    newRecord.size = Enum.BatchSize.Size25;
    newRecord.replant1Date = SpliteData.progressDate;
    newRecord.replant1Quantity = SpliteData.newQty;
    setQty(oldRecord, SpliteData);
  }
  else if(SpliteData.progressType == Enum.ProgressType.To30 
    && (oldRecord.size == Enum.BatchSize.Size25 || oldRecord.size == Enum.BatchSize.Size17))
  {
    newRecord.size = Enum.BatchSize.Size30;
    newRecord.replant2Date = SpliteData.progressDate;
    newRecord.replant2Quantity = SpliteData.newQty;
    setQty(oldRecord, SpliteData);
  }
  else if(SpliteData.progressType == Enum.ProgressType.To35 && oldRecord.size == Enum.BatchSize.Size25)
  {
    newRecord.size = Enum.BatchSize.Size35;
    newRecord.replant2Date = SpliteData.progressDate;
    newRecord.replant2Quantity = SpliteData.newQty;
    setQty(oldRecord, SpliteData);
  }
  else if(SpliteData.progressType == Enum.ProgressType.Move)
  {
    newRecord.size = oldRecord.size;
    setQty(oldRecord, SpliteData);
  }
  else if(SpliteData.progressType == Enum.ProgressType.Check)
  {
    newRecord.size = oldRecord.size;
    newRecord.replant1Quantity = SpliteData.newQty;
    setQty(oldRecord, SpliteData);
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
      console.error("詳細 JSON:", JSON.stringify(error.cause, null, 2));
    }
    console.error("Error creating batch:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

app.get('/api/sameRootBatches', async (c) => {
  let rootId = parseInt(c.req.query('rootId') as string);
  const batchId = parseInt(c.req.query('batchId') as string);
  if(rootId == 0){
    rootId = batchId;
  }
  const db = c.var.db;
  const result = DTOConvert.BatchDetail.toDtoList(
                  await db.query.plantBatches.findMany({
                    where: (fields, {eq, and, or, ne})=> and(
                                                            or(
                                                              eq(fields.id, rootId), 
                                                              eq(fields.rootId, rootId)),
                                                            ne(fields.id, batchId)),
                    orderBy: (fields, {desc})=> desc(fields.id),
                    ...joinEnitiy.BatchDetalRelationConfig
                  }));
  return c.json(result);
});
app.get('/api/sameVarietyBatches', async (c) => {
  let varietyId = parseInt(c.req.query('varietyId') as string);
  let sortByField = c.req.query('sortByField') ?? "id";
  let sortOrder = c.req.query('sortOrder') ?? "desc"
  const db = c.var.db;
  const result = DTOConvert.BatchDetail.toDtoList(
                  await db.query.plantBatches.findMany({
                    where: (fields, {eq, and})=> and(eq(fields.varietyId, varietyId), eq(fields.isNode, true)),
                    orderBy: (fields, { desc, asc }) => {
                      if (sortByField in fields) {
                        const orderFn = sortOrder === "desc" ? desc : asc;
                        return orderFn(fields[sortByField as keyof typeof fields]);
                      }
                      return desc(fields.id); 
                    },
                    ...joinEnitiy.BatchDetalRelationConfig
                  }));
  return c.json(result);
});

app.get('/api/varieties', async (c) => {
  const db = c.var.db;
  const result = DTOConvert.Variety.toDtoList(await db.select().from(schema.varieties).all());
  return c.json(result);
});

app.post('/api/variety', async (c) => {
  const db = c.var.db;
  const createData: DTO.Variety = await c.req.json();
  try
  {
    const result = await db.insert(schema.varieties).values({
      name: createData.name
    }).run();
    
    if(result)
    {
      return c.json({ success: true }, 200);
    }
    else
    {
      return c.json({ error: "Failed to create variety" }, 500);
    }
  }
  catch(e)
  {
    console.error("Error creating variety:", e);
    return c.json({ error: "Internal server error" }, 500);
  }
});

app.get('/api/variety', async (c) => {
  const db = c.var.db;
  const id = parseInt(c.req.query('id') as string);
  if(id)
  {
    var data = await db.query.varieties.findFirst({where: (fields, {eq})=> eq(fields.id, id)});
    if(data)
    {
      const result = DTOConvert.Variety.toDto(data);
      return c.json(result);
    }
    else
    {
      return c.json({ error: "variety not found" }, 404);
    }
  }
  else
  {
    return c.json({ error: "Failed to get variety" }, 401);
  }
});

export default app;

function checkIsNode(oldRecord: typeof schema.plantBatches.$inferInsert, SpliteData: DTO.SpliteData)
{
  if(oldRecord == null || SpliteData == null || oldRecord.currentQuantity == null || SpliteData.newQty == null)
    return;
  if(oldRecord.currentQuantity < 0)
  {
    oldRecord.currentQuantity = 0;
    oldRecord.isNode = false;
  }
  else
  {
    oldRecord.isNode = true;
  }
}
function setQty(oldRecord: typeof schema.plantBatches.$inferInsert, SpliteData: DTO.SpliteData)
{
  if(oldRecord == null || SpliteData == null || oldRecord.currentQuantity == null || SpliteData.newQty == null)
    return;
  if(SpliteData.oldQty == -1)
  {
    oldRecord.currentQuantity -= SpliteData.newQty;
    checkIsNode(oldRecord, SpliteData);
  }
  else if(SpliteData.oldQty > -1)
  {
    oldRecord.currentQuantity = SpliteData.oldQty;
    checkIsNode(oldRecord, SpliteData);
  } 
}