import { ICategory } from "src/common";

export class Category {
 
    category: ICategory

   
}
export class CategoryResponse{
  docsCount?:number
      limit?:number
      pages?:number
      currentPage?:number |undefined
      result: ICategory[] ;
}
