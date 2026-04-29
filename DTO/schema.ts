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
    varietyName: string;
    size: string;
    qty: number;
    orderId: number;
    lastInventoryTime: string | null;
    flaskExitDate: string | null;
    flaskExitQuantity: number | null;
    replant1Date: string | null;
    replant1Quantity: number | null;
    replant2Date: string | null;
    replant2Quantity: number | null;   
};
export type Order = 
{
    id: number;
    customerName: string;
    varietyName: string;
    quantity: number;
    receivedDate: string;
}
