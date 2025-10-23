import { portalAlfa as api } from "./portalAlfa";
const injectedRtkApi = api
  .injectEndpoints({
    endpoints: (build) => ({
      getApiV1Banks: build.query<GetApiV1BanksApiResponse, GetApiV1BanksApiArg>(
        {
          query: (queryArg) => ({
            url: `/api/v1/banks`,
            params: {
              code: queryArg.code,
              name: queryArg.name,
            },
          }),
          providesTags: ["Banks"],
        },
      ),
      getApiV1Branches: build.query<
        GetApiV1BranchesApiResponse,
        GetApiV1BranchesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/branches`,
          params: {
            bplCode: queryArg.bplCode,
            bplName: queryArg.bplName,
            blpDescription: queryArg.blpDescription,
            page: queryArg.page,
            sizePage: queryArg.sizePage,
          },
        }),
        providesTags: ["Branches"],
      }),
      getApiV1BusinessPartners: build.query<
        GetApiV1BusinessPartnersApiResponse,
        GetApiV1BusinessPartnersApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/business-partners`,
          params: {
            bCardCode: queryArg.bCardCode,
            bCardName: queryArg.bCardName,
            page: queryArg.page,
            sizePage: queryArg.sizePage,
          },
        }),
        providesTags: ["BusinessPartners"],
      }),
      postApiV1BusinessPartners: build.mutation<
        PostApiV1BusinessPartnersApiResponse,
        PostApiV1BusinessPartnersApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/business-partners`,
          method: "POST",
          body: queryArg.createBusinessPartnersRequest,
        }),
        invalidatesTags: ["BusinessPartners"],
      }),
      getApiV1Currencies: build.query<
        GetApiV1CurrenciesApiResponse,
        GetApiV1CurrenciesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/currencies`,
          params: {
            code: queryArg.code,
            name: queryArg.name,
          },
        }),
        providesTags: ["Currencies"],
      }),
      postApiV1Item: build.mutation<
        PostApiV1ItemApiResponse,
        PostApiV1ItemApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/item`,
          method: "POST",
          body: queryArg.createItemsRequest,
        }),
        invalidatesTags: ["Items"],
      }),
      getApiV1Items: build.query<GetApiV1ItemsApiResponse, GetApiV1ItemsApiArg>(
        {
          query: (queryArg) => ({
            url: `/api/v1/items`,
            params: {
              itemName: queryArg.itemName,
              itemCode: queryArg.itemCode,
              page: queryArg.page,
              sizePage: queryArg.sizePage,
            },
          }),
          providesTags: ["Items"],
        },
      ),
      getApiV1PartnerGroups: build.query<
        GetApiV1PartnerGroupsApiResponse,
        GetApiV1PartnerGroupsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/partnerGroups`,
          params: {
            code: queryArg.code,
            name: queryArg.name,
          },
        }),
        providesTags: ["PartnerGroups"],
      }),
      getApiV1Precalculos: build.query<
        GetApiV1PrecalculosApiResponse,
        GetApiV1PrecalculosApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/precalculos`,
          params: {
            pageNumber: queryArg.pageNumber,
            pageSize: queryArg.pageSize,
            fromDate: queryArg.fromDate,
            toDate: queryArg.toDate,
            docStatus: queryArg.docStatus,
          },
        }),
        providesTags: ["Precalculo"],
      }),
      postApiV1Precalculos: build.mutation<
        PostApiV1PrecalculosApiResponse,
        PostApiV1PrecalculosApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/precalculos`,
          method: "POST",
          body: queryArg.createPrecalculoRequest,
        }),
        invalidatesTags: ["Precalculo"],
      }),
      getApiV1PrecalculosById: build.query<
        GetApiV1PrecalculosByIdApiResponse,
        GetApiV1PrecalculosByIdApiArg
      >({
        query: (queryArg) => ({ url: `/api/v1/precalculos/${queryArg.id}` }),
        providesTags: ["Precalculo"],
      }),
      deleteApiV1PrecalculosById: build.mutation<
        DeleteApiV1PrecalculosByIdApiResponse,
        DeleteApiV1PrecalculosByIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/precalculos/${queryArg.id}`,
          method: "DELETE",
        }),
        invalidatesTags: ["Precalculo"],
      }),
      patchApiV1PrecalculosById: build.mutation<
        PatchApiV1PrecalculosByIdApiResponse,
        PatchApiV1PrecalculosByIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/precalculos/${queryArg.id}`,
          method: "PATCH",
          body: queryArg.updatePrecalculoRequest,
        }),
        invalidatesTags: ["Precalculo"],
      }),
      getApiV1Projects: build.query<
        GetApiV1ProjectsApiResponse,
        GetApiV1ProjectsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/projects`,
          params: {
            projectName: queryArg.projectName,
            projectCode: queryArg.projectCode,
            page: queryArg.page,
            sizePage: queryArg.sizePage,
          },
        }),
        providesTags: ["Projects"],
      }),
      updateUser: build.mutation<UpdateUserApiResponse, UpdateUserApiArg>({
        query: (queryArg) => ({
          url: `/api/v1/users/${queryArg.id}`,
          method: "PATCH",
          body: queryArg.updateUserRequest,
        }),
        invalidatesTags: ["Users"],
      }),
      getUserById: build.query<GetUserByIdApiResponse, GetUserByIdApiArg>({
        query: (queryArg) => ({ url: `/api/v1/users/${queryArg.id}` }),
        providesTags: ["Users"],
      }),
      getUsers: build.query<GetUsersApiResponse, GetUsersApiArg>({
        query: (queryArg) => ({
          url: `/api/v1/users`,
          params: {
            filtroNombre: queryArg.filtroNombre,
            filtroPerfil: queryArg.filtroPerfil,
            filtroLineaNegocio: queryArg.filtroLineaNegocio,
            soloActivos: queryArg.soloActivos,
          },
        }),
        providesTags: ["Users"],
      }),
      createUser: build.mutation<CreateUserApiResponse, CreateUserApiArg>({
        query: (queryArg) => ({
          url: `/api/v1/users`,
          method: "POST",
          body: queryArg.createUserRequest,
        }),
        invalidatesTags: ["Users"],
      }),
      getTeam: build.query<GetTeamApiResponse, GetTeamApiArg>({
        query: (queryArg) => ({
          url: `/api/v1/users/leader/${queryArg.leaderId}/team`,
        }),
        providesTags: ["Users"],
      }),
      getMyPermissions: build.query<
        GetMyPermissionsApiResponse,
        GetMyPermissionsApiArg
      >({
        query: () => ({ url: `/api/v1/users/mis-permisos` }),
        providesTags: ["Users"],
      }),
      getAvailableLeaders: build.query<
        GetAvailableLeadersApiResponse,
        GetAvailableLeadersApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/users/available-leaders`,
          params: {
            idLineaNegocio: queryArg.idLineaNegocio,
          },
        }),
        providesTags: ["Users"],
      }),
      assignLeader: build.mutation<AssignLeaderApiResponse, AssignLeaderApiArg>(
        {
          query: (queryArg) => ({
            url: `/api/v1/users/${queryArg.userId}/leader`,
            method: "PATCH",
            body: queryArg.assignLeaderRequest,
          }),
          invalidatesTags: ["Users"],
        },
      ),
      getApiV1Warehouses: build.query<
        GetApiV1WarehousesApiResponse,
        GetApiV1WarehousesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/warehouses`,
          params: {
            itemCode: queryArg.itemCode,
            warehouseCode: queryArg.warehouseCode,
            warehouseName: queryArg.warehouseName,
            page: queryArg.page,
            sizePage: queryArg.sizePage,
          },
        }),
        providesTags: ["Warehouses"],
      }),
    }),
    overrideExisting: false,
  });
export { injectedRtkApi as endpointsApi };
export type GetApiV1BanksApiResponse = /** status 200 OK */ GetBanksResponse[];
export type GetApiV1BanksApiArg = {
  code?: string;
  name?: string;
};
export type GetApiV1BranchesApiResponse =
  /** status 200 OK */ GetBranchesListResponse[];
export type GetApiV1BranchesApiArg = {
  bplCode?: number;
  bplName?: string;
  blpDescription?: string;
  page?: number;
  sizePage?: number;
};
export type GetApiV1BusinessPartnersApiResponse =
  /** status 200 OK */ BusinessPartnersResponse;
export type GetApiV1BusinessPartnersApiArg = {
  bCardCode?: string;
  bCardName?: string;
  page?: number;
  sizePage?: number;
};
export type PostApiV1BusinessPartnersApiResponse =
  /** status 201 Created */ CreateBusinessPartnersResponse;
export type PostApiV1BusinessPartnersApiArg = {
  createBusinessPartnersRequest: CreateBusinessPartnersRequest;
};
export type GetApiV1CurrenciesApiResponse = unknown;
export type GetApiV1CurrenciesApiArg = {
  code?: string;
  name?: string;
};
export type PostApiV1ItemApiResponse =
  /** status 201 Created */ CreateItemsResponse;
export type PostApiV1ItemApiArg = {
  createItemsRequest: CreateItemsRequest;
};
export type GetApiV1ItemsApiResponse =
  /** status 200 OK */ GetItemsResponsePagedResponseRead;
export type GetApiV1ItemsApiArg = {
  itemName?: string;
  itemCode?: string;
  page?: number;
  sizePage?: number;
};
export type GetApiV1PartnerGroupsApiResponse =
  /** status 200 OK */ GetPartnerGroupsResponse[];
export type GetApiV1PartnerGroupsApiArg = {
  code?: string;
  name?: string;
};
export type GetApiV1PrecalculosApiResponse =
  /** status 200 OK */ GetPrecalculosListResponse[];
export type GetApiV1PrecalculosApiArg = {
  pageNumber?: number;
  pageSize?: number;
  fromDate?: string;
  toDate?: string;
  docStatus?: number;
};
export type PostApiV1PrecalculosApiResponse =
  /** status 201 Created */ CreatePrecalculoResponse;
export type PostApiV1PrecalculosApiArg = {
  createPrecalculoRequest: CreatePrecalculoRequest;
};
export type GetApiV1PrecalculosByIdApiResponse =
  /** status 200 OK */ GetPrecalculoByIdResponse;
export type GetApiV1PrecalculosByIdApiArg = {
  id: number;
};
export type DeleteApiV1PrecalculosByIdApiResponse = unknown;
export type DeleteApiV1PrecalculosByIdApiArg = {
  id: number;
};
export type PatchApiV1PrecalculosByIdApiResponse =
  /** status 200 OK */ UpdatePrecalculoResponse;
export type PatchApiV1PrecalculosByIdApiArg = {
  id: number;
  updatePrecalculoRequest: UpdatePrecalculoRequest;
};
export type GetApiV1ProjectsApiResponse =
  /** status 200 OK */ GetProjectsResponsePagedResponseRead;
export type GetApiV1ProjectsApiArg = {
  projectName?: string;
  projectCode?: string;
  page?: number;
  sizePage?: number;
};
export type UpdateUserApiResponse = /** status 200 OK */ UserResponse;
export type UpdateUserApiArg = {
  id: number;
  updateUserRequest: UpdateUserRequest;
};
export type GetUserByIdApiResponse = /** status 200 OK */ UserResponse;
export type GetUserByIdApiArg = {
  id: number;
};
export type GetUsersApiResponse = /** status 200 OK */ UserListResponse[];
export type GetUsersApiArg = {
  filtroNombre?: string;
  filtroPerfil?: string;
  filtroLineaNegocio?: number;
  soloActivos?: boolean;
};
export type CreateUserApiResponse = /** status 201 Created */ UserResponse;
export type CreateUserApiArg = {
  createUserRequest: CreateUserRequest;
};
export type GetTeamApiResponse = /** status 200 OK */ TeamMemberResponse[];
export type GetTeamApiArg = {
  leaderId: number;
};
export type GetMyPermissionsApiResponse =
  /** status 200 OK */ GetMyPermissionsResponse;
export type GetMyPermissionsApiArg = void;
export type GetAvailableLeadersApiResponse =
  /** status 200 OK */ AvailableLeaderResponse[];
export type GetAvailableLeadersApiArg = {
  idLineaNegocio?: number;
};
export type AssignLeaderApiResponse = /** status 200 OK */ UserResponse;
export type AssignLeaderApiArg = {
  userId: number;
  assignLeaderRequest: AssignLeaderRequest;
};
export type GetApiV1WarehousesApiResponse =
  /** status 200 OK */ GetWarehouseResponsePagedResponseRead;
export type GetApiV1WarehousesApiArg = {
  itemCode: string;
  warehouseCode?: string;
  warehouseName?: string;
  page?: number;
  sizePage?: number;
};
export type GetBanksResponse = {
  code?: string;
  name?: string;
};
export type GetBranchesListResponse = {
  bplId?: number;
  bplName?: string;
  blpDescription?: string;
};
export type HttpValidationProblemDetails = {
  type?: string | null;
  title?: string | null;
  status?: number | null;
  detail?: string | null;
  instance?: string | null;
  errors?: {
    [key: string]: string[];
  };
  [key: string]: any;
};
export type ProblemDetails = {
  type?: string | null;
  title?: string | null;
  status?: number | null;
  detail?: string | null;
  instance?: string | null;
  [key: string]: any;
};
export type GetBusinessPartnersResponse = {
  cardCode?: string;
  cardName?: string;
};
export type BusinessPartnersResponse = {
  data?: GetBusinessPartnersResponse[];
  totalRecords?: number;
  page?: number;
  sizePage?: number;
};
export type CreateBusinessPartnersResponse = {
  cardCode?: string;
  cardName?: string;
};
export type CreateBusinessPartnersRequest = {
  cardCode?: string;
  cardName?: string;
  cardType?: string;
  federalTaxID?: string;
  groupCode?: number;
  emailAddress?: string;
  currency?: string;
  debitorAccount?: string;
  payTermsGrpCode?: number;
  bankCode?: string;
  accountNo?: string;
  accountName?: string;
};
export type CreateItemsResponse = {
  codigoArtiuclo?: string;
};
export type CreateItemsRequest = {
  codigoArtiuclo?: string;
  descripcionArticulo?: string;
  precioUnitario?: number;
  costoTotal?: number;
};
export type GetItemsResponse = {
  itemCode?: string;
  itemName?: string;
  movingAveragePrice?: number | null;
  avgStdPrice?: number | null;
};
export type GetItemsResponsePagedResponse = {
  data: GetItemsResponse[];
  totalRecords: number;
  currentPage: number;
  pageSize: number;
};
export type GetItemsResponsePagedResponseRead = {
  data: GetItemsResponse[];
  totalRecords: number;
  totalPages?: number;
  currentPage: number;
  pageSize: number;
};
export type GetPartnerGroupsResponse = {
  code?: number;
  name?: string;
};
export type GetPrecalculoDetalleResponse = {
  idDetalle?: number;
  idPrecalculo?: number;
  idLinea?: number;
  articuloSap?: string;
  descripcion?: string;
  cantidad?: number;
  costoUnitario?: number;
  costoTotal?: number;
  esArticuloManual?: boolean;
  ordenItem?: number | null;
  fechaCreacion?: string;
};
export type GetPrecalculosListResponse = {
  idPrecalculo?: number;
  nombrePrecalculo?: string;
  cliente?: string;
  dosis?: string;
  observacion?: string;
  articuloFabricar?: string;
  idLineaNegocio?: number;
  estadoAprobacion?: string;
  observacionAprobacion?: string;
  usuarioCreacion?: number;
  usuarioAprobacion?: number | null;
  fechaCreacion?: string;
  fechaAprobacion?: string | null;
  tieneRecetaSap?: boolean;
  activo?: boolean;
  detalles?: GetPrecalculoDetalleResponse[];
};
export type CreatePrecalculoResponse = {
  idPrecalculo?: number;
  nombrePrecalculo?: string;
  totalCosto?: number;
};
export type CreatePrecalculoDetalleRequest = {
  idLinea: number;
  articuloSap?: string;
  descripcion: string;
  cantidad: number;
  costoUnitario: number;
  costoTotal: number;
  esArticuloManual?: boolean;
  ordenItem?: number | null;
};
export type CreatePrecalculoRequest = {
  nombrePrecalculo: string;
  cliente: string;
  dosis: string;
  observacion: string;
  articuloFabricar?: string;
  idLineaNegocio?: number;
  tieneRecetaSap?: boolean;
  activo?: boolean;
  detalles?: CreatePrecalculoDetalleRequest[];
};
export type GetPrecalculoDetalleByIdResponse = {
  idDetalle?: number;
  idLinea?: number;
  articuloSap?: string | null;
  descripcion?: string;
  cantidad?: number;
  costoUnitario?: number;
  costoTotal?: number;
  esArticuloManual?: boolean;
  ordenItem?: number | null;
  fechaCreacion?: string;
};
export type GetPrecalculoByIdResponse = {
  idPrecalculo?: number;
  nombrePrecalculo?: string;
  cliente?: string;
  dosis?: string;
  observacion?: string;
  articuloFabricar?: string | null;
  idLineaNegocio?: number;
  estadoAprobacion?: number;
  observacionAprobacion?: string | null;
  usuarioCreacion?: number;
  usuarioAprobacion?: number | null;
  fechaCreacion?: string;
  fechaAprobacion?: string | null;
  tieneRecetaSap?: boolean;
  activo?: boolean;
  fechaModificacion?: string;
  usuarioModificacion?: number;
  detalles?: GetPrecalculoDetalleByIdResponse[];
};
export type UpdatePrecalculoResponse = {
  idPrecalculo?: number;
  nombrePrecalculo?: string;
};
export type PreCalculateStateEnum =
  | "Pending"
  | "Draft"
  | "Aproved"
  | "Rejected";
export type UpdatePrecalculoDetalleRequest = {
  idLinea: number;
  articuloSap?: string | null;
  descripcion: string;
  cantidad: number;
  costoUnitario: number;
  costoTotal: number;
  esArticuloManual?: boolean;
  ordenItem?: number | null;
};
export type UpdatePrecalculoRequest = {
  nombrePrecalculo?: string | null;
  cliente?: string | null;
  dosis?: string | null;
  observacion?: string | null;
  articuloFabricar?: string | null;
  idLineaNegocio?: number | null;
  estadoAprobacion?: PreCalculateStateEnum;
  observacionAprobacion?: string | null;
  usuarioAprobacion?: number | null;
  tieneRecetaSap?: boolean | null;
  activo?: boolean | null;
  detalles?: UpdatePrecalculoDetalleRequest[] | null;
};
export type GetProjectsResponse = {
  code?: string;
  name?: string;
};
export type GetProjectsResponsePagedResponse = {
  data: GetProjectsResponse[];
  totalRecords: number;
  currentPage: number;
  pageSize: number;
};
export type GetProjectsResponsePagedResponseRead = {
  data: GetProjectsResponse[];
  totalRecords: number;
  totalPages?: number;
  currentPage: number;
  pageSize: number;
};
export type PerfilUsuario =
  | "Ingeniero"
  | "Lider"
  | "Gerente"
  | "Manager"
  | "Administrador";
export type PermisosGeneralesDto = {
  activo?: boolean;
  aprobador?: boolean;
  soloLectura?: boolean;
  accesoFull?: boolean;
};
export type PermisosDesarrolloDto = {
  tieneAcceso?: boolean;
  creaPrecalculos?: boolean;
  creaPlanesCalidad?: boolean;
  creaFichasTecnicas?: boolean;
  creaNormasElaboracion?: boolean;
};
export type PermisosCalidadDto = {
  tieneAcceso?: boolean;
  creaOrdenesCalidad?: boolean;
  liberaLotes?: boolean;
  revalidaLotes?: boolean;
};
export type PermisosProduccionDto = {
  tieneAcceso?: boolean;
  imprimeEtiquetas?: boolean;
  imprimeTarjas?: boolean;
  registraControlProductivo?: boolean;
};
export type UserResponse = {
  idUsuario?: number;
  username?: string;
  nombre?: string;
  correo?: string;
  idLineaNegocio?: number;
  codigoLineaNegocio?: string;
  descripcionLineaNegocio?: string;
  perfil?: PerfilUsuario;
  liderAsignado?: number | null;
  nombreLider?: string | null;
  permisosGenerales?: PermisosGeneralesDto;
  permisosDesarrollo?: PermisosDesarrolloDto;
  permisosCalidad?: PermisosCalidadDto;
  permisosProduccion?: PermisosProduccionDto;
  fechaCreacion?: string;
  fechaUltimaModificacion?: string;
};
export type UpdateUserRequest = {
  username?: string | null;
  nombre?: string | null;
  correo?: string | null;
  idLineaNegocio?: number | null;
  perfil?: PerfilUsuario;
  liderAsignado?: number | null;
  permisosGenerales?: PermisosGeneralesDto;
  permisosDesarrollo?: PermisosDesarrolloDto;
  permisosCalidad?: PermisosCalidadDto;
  permisosProduccion?: PermisosProduccionDto;
};
export type UserListResponse = {
  idUsuario?: number;
  username?: string;
  nombre?: string;
  correo?: string;
  idLineaNegocio?: number | null;
  codigoLineaNegocio?: string | null;
  descripcionLineaNegocio?: string | null;
  perfil?: PerfilUsuario;
  activo?: boolean;
  fechaCreacion?: string;
};
export type CreateUserRequest = {
  username?: string;
  nombre?: string;
  correo?: string;
  idLineaNegocio?: number;
  perfil?: PerfilUsuario;
  liderAsignado?: number | null;
  permisosGenerales?: PermisosGeneralesDto;
  permisosDesarrollo?: PermisosDesarrolloDto;
  permisosCalidad?: PermisosCalidadDto;
  permisosProduccion?: PermisosProduccionDto;
};
export type TeamMemberResponse = {
  idUsuario?: number;
  username?: string;
  nombre?: string;
  correo?: string;
  idLineaNegocio?: number;
  codigoLineaNegocio?: string;
  descripcionLineaNegocio?: string;
  perfil?: PerfilUsuario;
  activo?: boolean;
};
export type PermisosPrecalculosDto = {
  puedeCrear?: boolean;
  puedeEliminar?: boolean;
  puedeModificarAprobados?: boolean;
  puedeDescargarExcel?: boolean;
  puedeVerTodos?: boolean;
  puedeEnviarAAprobacion?: boolean;
  puedeCrearRecetaSap?: boolean;
};
export type PermisosRecetasDto = {
  puedeVisualizar?: boolean;
  puedeModificar?: boolean;
  puedeEliminar?: boolean;
};
export type PermisosPlanesCalidadDto = {
  puedeCrear?: boolean;
  puedeModificar?: boolean;
  puedeEliminar?: boolean;
};
export type GetMyPermissionsResponse = {
  perfil?: string;
  idLineaNegocio?: number;
  lineaNegocio?: string;
  permisosGenerales?: PermisosGeneralesDto;
  desarrollo?: PermisosDesarrolloDto;
  calidad?: PermisosCalidadDto;
  produccion?: PermisosProduccionDto;
  precalculos?: PermisosPrecalculosDto;
  recetas?: PermisosRecetasDto;
  planesCalidad?: PermisosPlanesCalidadDto;
};
export type AvailableLeaderResponse = {
  idUsuario?: number;
  nombre?: string;
  correo?: string;
  perfil?: PerfilUsuario;
  idLineaNegocio?: number;
  codigoLineaNegocio?: string;
  descripcionLineaNegocio?: string;
};
export type AssignLeaderRequest = {
  liderAsignado?: number | null;
};
export type GetWarehouseResponse = {
  code?: string;
  name?: string;
};
export type GetWarehouseResponsePagedResponse = {
  data: GetWarehouseResponse[];
  totalRecords: number;
  currentPage: number;
  pageSize: number;
};
export type GetWarehouseResponsePagedResponseRead = {
  data: GetWarehouseResponse[];
  totalRecords: number;
  totalPages?: number;
  currentPage: number;
  pageSize: number;
};
export const {
  useGetApiV1BanksQuery,
  useLazyGetApiV1BanksQuery,
  useGetApiV1BranchesQuery,
  useLazyGetApiV1BranchesQuery,
  useGetApiV1BusinessPartnersQuery,
  useLazyGetApiV1BusinessPartnersQuery,
  usePostApiV1BusinessPartnersMutation,
  useGetApiV1CurrenciesQuery,
  useLazyGetApiV1CurrenciesQuery,
  usePostApiV1ItemMutation,
  useGetApiV1ItemsQuery,
  useLazyGetApiV1ItemsQuery,
  useGetApiV1PartnerGroupsQuery,
  useLazyGetApiV1PartnerGroupsQuery,
  useGetApiV1PrecalculosQuery,
  useLazyGetApiV1PrecalculosQuery,
  usePostApiV1PrecalculosMutation,
  useGetApiV1PrecalculosByIdQuery,
  useLazyGetApiV1PrecalculosByIdQuery,
  useDeleteApiV1PrecalculosByIdMutation,
  usePatchApiV1PrecalculosByIdMutation,
  useGetApiV1ProjectsQuery,
  useLazyGetApiV1ProjectsQuery,
  useUpdateUserMutation,
  useGetUserByIdQuery,
  useLazyGetUserByIdQuery,
  useGetUsersQuery,
  useLazyGetUsersQuery,
  useCreateUserMutation,
  useGetTeamQuery,
  useLazyGetTeamQuery,
  useGetMyPermissionsQuery,
  useLazyGetMyPermissionsQuery,
  useGetAvailableLeadersQuery,
  useLazyGetAvailableLeadersQuery,
  useAssignLeaderMutation,
  useGetApiV1WarehousesQuery,
  useLazyGetApiV1WarehousesQuery,
} = injectedRtkApi;
