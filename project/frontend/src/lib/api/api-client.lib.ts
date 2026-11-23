import { HttpMethod } from "./http.client";

export const API_PREFIX = "/api";

const apiClientBase = {
  auth: {
    me: { url: `${API_PREFIX}/auth/me`, method: "GET" as HttpMethod },
    register: {
      url: `${API_PREFIX}/auth/register`,
      method: "POST" as HttpMethod,
    },
    refresh: {
      url: `${API_PREFIX}/auth/refresh`,
      method: "POST" as HttpMethod,
    },
    loginBase: {
      url: `${API_PREFIX}/auth/login-base`,
      method: "POST" as HttpMethod,
    },
    loginGoogle: {
      url: `${API_PREFIX}/auth/login-google`,
      method: "POST" as HttpMethod,
    },
    resetPassword: {
      url: `${API_PREFIX}/auth/reset`,
      method: "POST" as HttpMethod,
    },
    forgotPassword: {
      url: `${API_PREFIX}/auth/forgot-password`,
      method: "POST" as HttpMethod,
    },
    logOut: { url: `${API_PREFIX}/auth/logout`, method: "POST" as HttpMethod },
    createBaseAuth: {
      url: `${API_PREFIX}/auth/create-base-auth`,
      method: "POST" as HttpMethod,
    },
    changePassword: {
      url: `${API_PREFIX}/auth/change-password`,
      method: "POST" as HttpMethod,
    },
    changeEmail: {
      url: `${API_PREFIX}/auth/change-email`,
      method: "POST" as HttpMethod,
    },
    unlinkProvider: {
      url: `${API_PREFIX}/auth/unlink-provider`,
      method: "POST" as HttpMethod,
    },
    linkGoogle: {
      url: `${API_PREFIX}/auth/link-google`,
      method: "POST" as HttpMethod,
    },
    verifyPassword: {
      url: `${API_PREFIX}/auth/verify-password`,
      method: "POST" as HttpMethod,
    },
    verifyGoogle: {
      url: `${API_PREFIX}/auth/verify-google`,
      method: "POST" as HttpMethod,
    },
    deleteAccount: {
      url: `${API_PREFIX}/auth/account`,
      method: "DELETE" as HttpMethod,
    },
  },
  tree: {
    getFamily: {
      url: (groupId: string) => `${API_PREFIX}/tree/${groupId}`,
      method: "GET" as HttpMethod,
    },
    updateFamily: {
      url: (groupId: string) => `${API_PREFIX}/tree/${groupId}`,
      method: "PUT" as HttpMethod,
    },
    applyChanges: {
      url: (groupId: string) => `${API_PREFIX}/tree/${groupId}/changes`,
      method: "POST" as HttpMethod,
    },
    searchMembers: {
      url: (groupId: string) => `${API_PREFIX}/tree/${groupId}/members`,
      method: "GET" as HttpMethod,
    },
    assignMedia: {
      url: (groupId: string, memberId: string) =>
        `${API_PREFIX}/tree/${groupId}/members/${memberId}/media`,
      method: "PATCH" as HttpMethod,
    },
  },
  groupFamily: {
    createGroup: {
      url: `${API_PREFIX}/group-family`,
      method: "POST" as HttpMethod,
    },
    updateGroup: {
      url: (groupId: string) => `${API_PREFIX}/group-family/${groupId}`,
      method: "PATCH" as HttpMethod,
    },

    getAll: {
      url: `${API_PREFIX}/group-family`,
      method: "GET" as HttpMethod,
    },
    getDetail: {
      url: (groupId: string) => `${API_PREFIX}/group-family/${groupId}`,
      method: "GET" as HttpMethod,
    },
    deleteGroup: {
      url: (groupId: string) => `${API_PREFIX}/group-family/${groupId}`,
      method: "DELETE" as HttpMethod,
    },
    transferOwnership: {
      url: (groupId: string) =>
        `${API_PREFIX}/group-family/${groupId}/transfer-ownership`,
      method: "PATCH" as HttpMethod,
    },
    joinGroup: {
      url: (token: string) => `${API_PREFIX}/group-family/join?token=${token}`,
      method: "POST" as HttpMethod,
    },
    pinMember: {
      url: (groupId: string) => `${API_PREFIX}/group-family/${groupId}/pin`,
      method: "PATCH" as HttpMethod,
    },
  },
  user: {
    updateUser: {
      url: (userId: string) => `${API_PREFIX}/users/${userId}`,
      method: "PATCH" as HttpMethod,
    },
    getDetail: {
      url: (userId: string) => `${API_PREFIX}/users/${userId}`,
      method: "GET" as HttpMethod,
    },
    getAll: { url: `${API_PREFIX}/users`, method: "GET" as HttpMethod },
    changeEmail: {
      url: (userId: string) => `${API_PREFIX}/users/${userId}/change-email`,
      method: "POST" as HttpMethod,
    },
    getAuthProviders: {
      url: (userId: string) => `${API_PREFIX}/users/${userId}/auth-providers`,
      method: "GET" as HttpMethod,
    },
    getAuthLogs: {
      url: (userId: string) => `${API_PREFIX}/users/${userId}/auth-logs`,
      method: "GET" as HttpMethod,
    },
    deleteAccount: {
      url: `${API_PREFIX}/auth/account`,
      method: "DELETE" as HttpMethod,
    },
  },
  groupMember: {
    updateRole: {
      url: (membershipId: string) =>
        `${API_PREFIX}/member/${membershipId}`,
      method: "PATCH" as HttpMethod,
    },
    deleteGroupMember: {
      url: (groupId: string, memberId: string) =>
        `${API_PREFIX}/member/${groupId}/${memberId}`,
      method: "DELETE" as HttpMethod,
    },
  },
  invite: {
    createInvite: { url: `${API_PREFIX}/invite`, method: "POST" as HttpMethod },
    create: { url: `${API_PREFIX}/invite`, method: "POST" as HttpMethod },
    getInviteInfo: {
      url: (token: string) => `${API_PREFIX}/invite/${token}`,
      method: "GET" as HttpMethod,
    },
  },
  events: {
    createEvent: { url: `${API_PREFIX}/events`, method: "POST" as HttpMethod },
    getAllEvents: { url: `${API_PREFIX}/events`, method: "GET" as HttpMethod },
    getEvent: {
      url: (eventId: string) => `${API_PREFIX}/events/${eventId}`,
      method: "GET" as HttpMethod,
    },
    getEventInstances: {
      url: (eventId: string) => `${API_PREFIX}/events/${eventId}/instances`,
      method: "GET" as HttpMethod,
    },
    updateEvent: {
      url: (eventId: string) => `${API_PREFIX}/events/${eventId}`,
      method: "PATCH" as HttpMethod,
    },
    cancelInstance: {
      url: (eventId: string, instanceId: string) =>
        `${API_PREFIX}/events/${eventId}/instances/${instanceId}`,
      method: "PATCH" as HttpMethod,
    },
    deleteEvent: {
      url: (eventId: string) => `${API_PREFIX}/events/${eventId}`,
      method: "DELETE" as HttpMethod,
    },
  },
  albums: {
    listAlbums: { url: `${API_PREFIX}/albums`, method: "GET" as HttpMethod },
    getAlbums: { url: `${API_PREFIX}/albums`, method: "GET" as HttpMethod },
    list: { url: `${API_PREFIX}/albums`, method: "GET" as HttpMethod },
    getAll: { url: `${API_PREFIX}/albums`, method: "GET" as HttpMethod },
    getAllAlbums: { url: `${API_PREFIX}/albums`, method: "GET" as HttpMethod },
    getAlbum: {
      url: (id?: string) => `${API_PREFIX}/albums/${id ?? ""}`,
      method: "GET" as HttpMethod,
    },
    get: {
      url: (id?: string) => `${API_PREFIX}/albums/${id ?? ""}`,
      method: "GET" as HttpMethod,
    },
    createAlbum: { url: `${API_PREFIX}/albums`, method: "POST" as HttpMethod },
    create: { url: `${API_PREFIX}/albums`, method: "POST" as HttpMethod },
    deleteAlbum: {
      url: (id?: string) => `${API_PREFIX}/albums/${id ?? ""}`,
      method: "DELETE" as HttpMethod,
    },
    removeAlbum: {
      url: (id?: string) => `${API_PREFIX}/albums/${id ?? ""}`,
      method: "DELETE" as HttpMethod,
    },
    delete: {
      url: (id?: string) => `${API_PREFIX}/albums/${id ?? ""}`,
      method: "DELETE" as HttpMethod,
    },
  },
  media: {
    uploadMedia: {
      url: `${API_PREFIX}/media/upload`,
      method: "POST" as HttpMethod,
    },
    upload: {
      url: `${API_PREFIX}/media/upload`,
      method: "POST" as HttpMethod,
    },
    updateMedia: {
      url: (id?: string) => `${API_PREFIX}/media/${id ?? ""}`,
      method: "PATCH" as HttpMethod,
    },
    hideMedia: {
      url: (id?: string) => `${API_PREFIX}/media/${id ?? ""}`,
      method: "PATCH" as HttpMethod,
    },
    toggleHidden: {
      url: (id?: string) => `${API_PREFIX}/media/${id ?? ""}`,
      method: "PATCH" as HttpMethod,
    },
    update: {
      url: (id?: string) => `${API_PREFIX}/media/${id ?? ""}`,
      method: "PATCH" as HttpMethod,
    },
    deleteMedia: {
      url: (id?: string, target?: string) =>
        `${API_PREFIX}/media/${id ?? ""}/${target ?? ""}`,
      method: "DELETE" as HttpMethod,
    },
    softDeleteMedia: {
      url: (id?: string, target?: string) =>
        `${API_PREFIX}/media/${id ?? ""}/${target ?? ""}`,
      method: "DELETE" as HttpMethod,
    },
    delete: {
      url: (id?: string, target?: string) =>
        `${API_PREFIX}/media/${id ?? ""}/${target ?? ""}`,
      method: "DELETE" as HttpMethod,
    },
    restoreMedia: {
      url: (id?: string) => `${API_PREFIX}/media/${id ?? ""}/restore`,
      method: "POST" as HttpMethod,
    },
    restore: {
      url: (id?: string) => `${API_PREFIX}/media/${id ?? ""}/restore`,
      method: "POST" as HttpMethod,
    },
    deleteMediaPermanently: {
      url: (id?: string, target?: string) =>
        `${API_PREFIX}/media/${id ?? ""}/${target ?? ""}/permanent`,
      method: "DELETE" as HttpMethod,
    },
    permanentDeleteMedia: {
      url: (id?: string, target?: string) =>
        `${API_PREFIX}/media/${id ?? ""}/${target ?? ""}/permanent`,
      method: "DELETE" as HttpMethod,
    },
    permanentDelete: {
      url: (id?: string, target?: string) =>
        `${API_PREFIX}/media/${id ?? ""}/${target ?? ""}/permanent`,
      method: "DELETE" as HttpMethod,
    },
    assignMedia: {
      url: (id?: string) => `${API_PREFIX}/media/${id ?? ""}/assign`,
      method: "PATCH" as HttpMethod,
    },
    assign: {
      url: (id?: string) => `${API_PREFIX}/media/${id ?? ""}/assign`,
      method: "PATCH" as HttpMethod,
    },
  },
  activity: {
    getActivity: {
      url: (groupId: string, page: number = 1, limit: number = 10) =>
        `${API_PREFIX}/activity/${groupId}/${page}/${limit}`,
      method: "GET" as HttpMethod,
    },
    getActivities: {
      url: (groupId: string, page: number = 1, limit: number = 10) =>
        `${API_PREFIX}/activity/${groupId}/${page}/${limit}`,
      method: "GET" as HttpMethod,
    },
    listActivity: {
      url: (groupId: string, page: number = 1, limit: number = 10) =>
        `${API_PREFIX}/activity/${groupId}/${page}/${limit}`,
      method: "GET" as HttpMethod,
    },
    list: {
      url: (groupId: string, page: number = 1, limit: number = 10) =>
        `${API_PREFIX}/activity/${groupId}/${page}/${limit}`,
      method: "GET" as HttpMethod,
    },
    getAll: {
      url: (groupId: string, page: number = 1, limit: number = 10) =>
        `${API_PREFIX}/activity/${groupId}/${page}/${limit}`,
      method: "GET" as HttpMethod,
    },
  },
  trash: {
    getTrash: {
      url: (groupId?: string) =>
        groupId
          ? `${API_PREFIX}/groups/${groupId}/trash`
          : `${API_PREFIX}/trash`,
      method: "GET" as HttpMethod,
    },
    listTrash: {
      url: (groupId?: string) =>
        groupId
          ? `${API_PREFIX}/groups/${groupId}/trash`
          : `${API_PREFIX}/trash`,
      method: "GET" as HttpMethod,
    },
    list: {
      url: (groupId?: string) =>
        groupId
          ? `${API_PREFIX}/groups/${groupId}/trash`
          : `${API_PREFIX}/trash`,
      method: "GET" as HttpMethod,
    },
    getAll: {
      url: (groupId?: string) =>
        groupId
          ? `${API_PREFIX}/groups/${groupId}/trash`
          : `${API_PREFIX}/trash`,
      method: "GET" as HttpMethod,
    },
    deleteTrash: {
      url: (mediaId?: string) => `${API_PREFIX}/trash/${mediaId ?? ""}`,
      method: "DELETE" as HttpMethod,
    },
    permanentDeleteTrash: {
      url: (mediaId?: string) => `${API_PREFIX}/trash/${mediaId ?? ""}`,
      method: "DELETE" as HttpMethod,
    },
    permanentDelete: {
      url: (mediaId?: string) => `${API_PREFIX}/trash/${mediaId ?? ""}`,
      method: "DELETE" as HttpMethod,
    },
    delete: {
      url: (mediaId?: string) => `${API_PREFIX}/trash/${mediaId ?? ""}`,
      method: "DELETE" as HttpMethod,
    },
  },
  notifications: {
    getAllNotifications: {
      url: `${API_PREFIX}/notifications`,
      method: "GET" as HttpMethod,
    },
    markRead: {
      url: (notificationId: string) =>
        `${API_PREFIX}/notifications/${notificationId}/read`,
      method: "PATCH" as HttpMethod,
    },
    readAll: {
      url: `${API_PREFIX}/notifications/read-all`,
      method: "PATCH" as HttpMethod,
    },
  },
  health: {
    check: `${API_PREFIX}/health-check`,
  },
} as const;

export type ApiClient = typeof apiClientBase & {
  tree: (typeof apiClientBase)["tree"];
  node: (typeof apiClientBase)["tree"];
  nodes: (typeof apiClientBase)["tree"];
};

export const apiClient: ApiClient = apiClientBase as ApiClient;

const _apiClientAny = apiClient as Record<string, unknown>;
const _familyAny = apiClient.tree as unknown;
_apiClientAny.tree = _familyAny;
_apiClientAny.node = _familyAny;
_apiClientAny.nodes = _familyAny;

