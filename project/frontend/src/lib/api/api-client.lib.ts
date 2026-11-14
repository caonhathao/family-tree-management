import { HttpMethod } from "./http.client";

export const API_PREFIX = "/api";

export const apiClient = {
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
  family: {
    getFamily: {
      url: (groupId: string) => `${API_PREFIX}/family/${groupId}`,
      method: "GET" as HttpMethod,
    },
    updateFamily: {
      url: (groupId: string) => `${API_PREFIX}/family/${groupId}`,
      method: "PUT" as HttpMethod,
    },
    deleteFamily: {
      url: (familyId: string, groupId: string) =>
        `${API_PREFIX}/family/${groupId}/${familyId}`,
      method: "DELETE" as HttpMethod,
    },
    applyChanges: {
      url: (groupId: string) => `${API_PREFIX}/family/${groupId}/changes`,
      method: "POST" as HttpMethod,
    },
    searchMembers: {
      url: (groupId: string) => `${API_PREFIX}/family/${groupId}/members`,
      method: "GET" as HttpMethod,
    },
    assignPhoto: {
      url: (groupId: string, memberId: string) =>
        `${API_PREFIX}/family/${groupId}/members/${memberId}/photo`,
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
    quitGroup: {
      url: (groupId: string) => `${API_PREFIX}/group-family/${groupId}/quit`,
      method: "DELETE" as HttpMethod,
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
    getAuthProviders: {
      url: (userId: string) => `${API_PREFIX}/users/${userId}/auth-providers`,
      method: "GET" as HttpMethod,
    },
    getAuthLogs: {
      url: (userId: string) => `${API_PREFIX}/users/${userId}/auth-logs`,
      method: "GET" as HttpMethod,
    },
  },
  groupMember: {
    updateRole: {
      url: (groupId: string) => `${API_PREFIX}/group-member/${groupId}`,
      method: "PATCH" as HttpMethod,
    },
    changeLeader: {
      url: (groupId: string) => `${API_PREFIX}/group-member/leader/${groupId}`,
      method: "PATCH" as HttpMethod,
    },
    deleteGroupMember: {
      url: (groupId: string, memberId: string) =>
        `${API_PREFIX}/group-member/${groupId}/${memberId}`,
      method: "DELETE" as HttpMethod,
    },
  },
  invite: {
    createInvite: { url: `${API_PREFIX}/invite`, method: "POST" as HttpMethod },
    getInviteInfo: {
      url: (token: string) => `${API_PREFIX}/invite/${token}`,
      method: "GET" as HttpMethod,
    },
  },
  blog: {
    upsert: `${API_PREFIX}/blog`,
    list: `${API_PREFIX}/blog/list`,
    get: (slug: string) => `${API_PREFIX}/blog/${slug}`,
    delete: (slug: string) => `${API_PREFIX}/blog/${slug}`,
  },
  blogMedia: {
    upload: `${API_PREFIX}/blog-media/upload`,
    cleanup: `${API_PREFIX}/blog-media/cleanup`,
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
};
