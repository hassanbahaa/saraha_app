import { userRepository } from "../../DB/models/user/user.repository.js";

export const checkUserExist = async (email) => {
  return await userRepository.getOne({ email });
};

export const getProfile = async (userId) => {
  return await userRepository.getOne({ _id: userId, isDeleted: false });
};

export const updateProfile = async (userId, data) => {
  return await userRepository.update({ _id: userId }, data, { new: true });
};

export const deleteProfile = async (userId) => {
  return await userRepository.update(
    { _id: userId },
    { isDeleted: true },
    { new: true },
  );
};
