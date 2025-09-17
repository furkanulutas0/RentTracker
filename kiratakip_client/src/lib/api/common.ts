// Common DTOs matching backend Application/DTOs/Common/

export interface PagedResultDto<T> {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export interface PaginationParametersDto {
  page: number
  pageSize: number
  searchTerm?: string
  sortBy?: string
  sortDescending: boolean
}
