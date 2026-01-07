import { useState } from 'react';
import { View, Button, Modal, TextInput, StyleSheet } from 'react-native';
import { isTokenValid, login } from '../services/deviceService';
import { StackActions, useNavigation } from '@react-navigation/native';

export function HomeScreen() {
  const navigation = useNavigation();

  const [isModalVisible, setModalVisible] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleModal = async () => {
    const validToken = await isTokenValid();
    if (validToken) {
      navigation.dispatch(StackActions.replace('GroupAdmin'));
    } else {
      setModalVisible(!isModalVisible);
    }
  };

  const handleLogin = async () => {
    const response = await login(username, password);
    if (response) {
      setModalVisible(false);
      navigation.dispatch(StackActions.replace('GroupAdmin'));
    } else {
      console.log('error al realizar el login');
    }
  };

  return (
    <View style={{ flex: 1, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }}>
      <Button title="Administrador" onPress={handleModal} />
      <Button
        title="Participante"
        onPress={() => navigation.dispatch(StackActions.replace('Seleccionar grupo'))}
      ></Button>
      {/* <Button title='Test' onPress={() => navigation.navigate('Test')} ></Button> */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isModalVisible}
        onRequestClose={() => {
          setModalVisible(false);
        }}
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <TextInput
              placeholder="Usuario"
              style={styles.inputField}
              onChangeText={setUsername}
              placeholderTextColor={'black'}
            ></TextInput>
            <TextInput
              placeholder="Contraseña"
              style={styles.inputField}
              onChangeText={setPassword}
              placeholderTextColor={'black'}
              secureTextEntry={true}
            ></TextInput>
            <View style={styles.buttonContainer}>
              <Button title="Login" onPress={handleLogin}></Button>
              <Button title="Cerrar" onPress={() => setModalVisible(false)}></Button>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalView: {
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 35,
    alignItems: 'center',
    elevation: 5,
  },
  inputField: {
    width: '100%',
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 10,
    paddingLeft: 10,
    color: 'black',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '50%',
  },
});
