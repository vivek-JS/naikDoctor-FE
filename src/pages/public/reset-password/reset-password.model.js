import { NetworkManager, API } from "network/core"

export const useResetPasswordModel = () => {
  const resetPassword = async (values) => {
    const url = new URL(location.href)
    const pathname = url.pathname
    const segments = pathname.split("/")
    const lastSegment = segments[segments.length - 1]

    const instance = NetworkManager(API.AUTH.RESETPASSWORD)
    return await instance.request(values, [lastSegment])
  }

  return {
    resetPassword
  }
}
