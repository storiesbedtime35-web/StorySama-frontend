import { useState } from "react";
import { Button, TextInput, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";


export default function VerifyOtp() {
  const [code, setCode] = useState("");
  const dispatch = useDispatch();
  const {verificationId, user} = useSelector(
    (state: any) => state.user
  );

  console.log(verificationId, 'see verr', user, user?.deviceId)

  const handleVerify = async () => {
    // await dispatch(
    //   verifyPhoneOtp({
    //     verificationId,
    //     code,
    //     user : user.deviceId,
    //   })
    // ).unwrap();
  };

  return (
    <View>
      <TextInput
        value={code}
        onChangeText={setCode}
        keyboardType="number-pad"
      />
      <Button title="Verify OTP" onPress={handleVerify} />
    </View>
  );
}