import axios from "axios";

export default function useImageServices() {
  const fetchAllInspirationPhotos = async (limit = 0) => {
    try {
      const response = await axios.get(
        `/api/stock/inspirations?limit=${limit}`,


      );

      return response?.data;
    } catch (error) {
      console.log(error);
    }
  };

  return {
    fetchAllInspirationPhotos,
  };
}
