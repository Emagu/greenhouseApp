export type Greenhouse = {
    id: number;
    name: string;
};

export type Bed =
{
    id: number;
    name: string;
};

export type Batch = {
    id: number;
    varietyName: string;
    size: string;
    qty: number;
};

export type BatchDetail = {
    id: number;
    rootId: number;
    varietyName: string;
    greenhouseName: string;
    bedName: string;
    size: string;
    qty: number;
    isNode: boolean;
    lastInventoryTime: string | null;
    receivingDate: string | null;
    receivingQuantity: number;
    flaskExitDate: string | null;
    flaskExitQuantity: number | null;
    replant1Date: string | null;
    replant1Quantity: number | null;
    replant2Date: string | null;
    replant2Quantity: number | null;
};

export type CreateData = {
    varietyId: number;
    receivingDate: string;
    size: string;
    qty: number;
    greenhouseId: number;
    plantBedId: number;
};

export type SpliteData = {
    id: number;
    progressDate: string;
    progressType: string;
    newQty: number;
    oldQty: number | -1;
    greenhouseId: number;
    plantBedId: number;
}

export type Variety = {
    id: number;
    name: string;
};

export type AJAXResponse = {
    success: boolean,
    error: string | null
}