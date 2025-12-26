import axios from 'axios';

export const getFanStatus = async (ip) => {
  const { data } = await axios.get(`http://${ip}/api/status`, {
    timeout: 3000,
  });
  return data;
};

export const setPower = async (ip, power) => {
  const { data } = await axios.post(
    `http://${ip}/api/power`,
    { power },
    { timeout: 3000 }
  );
  return data;
};

export const setSpeed = async (ip, speed) => {
  const { data } = await axios.post(
    `http://${ip}/api/speed`,
    { speed },
    { timeout: 3000 }
  );
  return data;
};

export const setSchedule = async (ip, schedule) => {
  const { data } = await axios.post(`http://${ip}/api/schedule`, schedule, {
    timeout: 3000,
  });
  return data;
};
