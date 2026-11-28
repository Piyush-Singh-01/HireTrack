import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import axiosInstance from "../utils/AxiosInstance";
import ApiRoutes from "../utils/ApiRoutes";



export const useGetUserById = (userId) => {
  return useQuery({
    queryKey: ["PROFILE", userId],
    queryFn: async () => {
      const res = await axiosInstance.get(
        ApiRoutes.PROFILE.GET_USER_ID(userId),
      );
      return res.data?.data;
    },
    enabled: Boolean(userId), // run only when userId exists
    retry: 1,
    onError: (err) => {
      console.error(
        "Get user by ID error:",
        err?.response?.data || err.message,
      );
    },
  });
};
