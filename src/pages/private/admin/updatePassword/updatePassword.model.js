import { NetworkManager, API } from "network/core"

export const useUpdatePasswordModel = () => {
  const update = async (values) => {
    const instance = NetworkManager(API.HOSPITAL.UPDATE_HOSPITAL)

    const response = await instance.request(values)
    return response
  }

  return {
    update
  }
}
