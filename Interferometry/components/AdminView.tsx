import { View, Text, Button, StyleSheet, Alert, Modal, TextInput } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import MapView, { MapPressEvent, Marker } from 'react-native-maps';
import {
  fetchDevicePositions,
  callSimulation,
  sendRefPoint,
  sendParameters,
  simulation,
} from '../services/deviceService';
import { useState, useEffect } from 'react';
import Geolocation from '@react-native-community/geolocation';
import { CarouselImagesAdmin, CarouselImagesSimu } from './CarouselImages';

function Map({
  devicePositions,
  onMapPress,
  referencePoint,
  posAdmin,
}: {
  devicePositions: { id: number; latitude: number; longitude: number }[];
  onMapPress: (event: any) => void;
  referencePoint: { latitude: number; longitude: number } | null;
  posAdmin: { latitude: number; longitude: number; altitude: number };
}) {
  const initial = {
    latitude: referencePoint?.latitude || posAdmin.latitude,
    longitude: referencePoint?.longitude || posAdmin.longitude,
    latitudeDelta: 0.0000001,
    longitudeDelta: 0.0000001,
  };

  return (
    <>
      <MapView
        style={styles.map}
        initialRegion={initial}
        region={initial}
        onPress={onMapPress}
        showsCompass={false}
        showsMyLocationButton={false}
      >
        {devicePositions.map(device => (
          <Marker
            key={device.id}
            coordinate={{
              latitude: device.latitude,
              longitude: device.longitude,
            }}
          >
            <View style={styles.marker}></View>
          </Marker>
        ))}
        {referencePoint && (
          <Marker coordinate={referencePoint}>
            <View style={styles.markerAdmin}></View>
          </Marker>
        )}
      </MapView>
    </>
  );
}

export function AdminView() {
  const [simulatedButton, setSimulatedButton] = useState(false);
  const [devicePositions, setDevicePositions] = useState([]);
  const [selectingReferencePoint, setSelectingReferencePoint] = useState(false);
  const [referencePoint, setReferencePoint] = useState<{
    latitude: number;
    longitude: number;
    altitude: number;
  } | null>(null);
  const [isSimulationModalVisible, setSimulationModalVisible] = useState(false);
  const [activeImageId, setActiveImageId] = useState<number | undefined>(undefined);
  const [observationTime, setObservationTime] = useState('');
  const [samplingTime, setSamplingTime] = useState('');
  const [declination, setDeclination] = useState('');
  const [simulatedImages, setSimulatedImages] = useState([]);
  const [frequency, setFrequency] = useState('');
  const [scale, setScale] = useState('');
  const [scheme, setScheme] = useState('natural');
  const [robust_param, setRobustParam] = useState(0);
  const [currentLocation, setCurrentLocation] = useState({
    latitude: 0,
    longitude: 0,
    altitude: 0,
    latitudeDelta: 0.0000001,
    longitudeDelta: 0.0000001,
  });

  const handleDefineReferencePoint = () => {
    setSelectingReferencePoint(true);
  };

  const handleMapPress = (event: MapPressEvent) => {
    if (selectingReferencePoint) {
      const { latitude, longitude } = event.nativeEvent.coordinate;

      Geolocation.getCurrentPosition(
        position => {
          const altitude = position.coords.altitude;
          setReferencePoint({ latitude, longitude, altitude: altitude ?? 0 });
          Alert.alert('', 'Punto de referencia definido.');
          const refPoint = {
            latitude: latitude,
            longitude: longitude,
            altitude: altitude ?? 0,
          };
          sendRefPoint(refPoint);
          setSelectingReferencePoint(false);
        },
        error => {
          console.error('Error obteniendo altitud: ', error);
        },
        { enableHighAccuracy: true },
      );
    }
  };

  const formSimulation = () => {
    setSimulationModalVisible(true);
  };

  const performSimulation = async () => {
    const send = await sendParameters(
      Number(observationTime),
      Number(samplingTime),
      Number(declination),
      activeImageId ?? 0,
      Number(frequency),
      Number(scale),
      scheme,
      robust_param,
    );
    console.log('se envío parametros');
    const sim = await simulation(
      Number(observationTime),
      Number(samplingTime),
      Number(declination),
      Number(frequency),
      Number(scale),
      activeImageId ?? 0,
      scheme,
      robust_param,
    );
    setSimulatedImages(sim);
    setSimulatedButton(true);
    setSimulationModalVisible(false);
  };

  useEffect(() => {
    const watchId = Geolocation.watchPosition(
      position => {
        const { latitude, longitude, altitude } = position.coords;
        setCurrentLocation(prevRegion => ({
          ...prevRegion,
          latitude,
          longitude,
          altitude: altitude ?? 0,
        }));
      },
      error => {
        console.error(error);
      },
      {
        enableHighAccuracy: true,
        distanceFilter: 0,
        maximumAge: 1000,
        interval: 4000,
      },
    );

    let isMounted = true;

    const continuousFetch = async () => {
      while (isMounted) {
        try {
          await new Promise(resolve => setTimeout(() => resolve(true), 3000));
          const poss = await fetchDevicePositions();
          if (poss) setDevicePositions(poss);
        } catch (error) {
          console.error('Error durante la obtención de los posiciones de los dispositivos.', error);
        }
      }
    };

    continuousFetch();

    return () => {
      Geolocation.clearWatch(watchId);
      isMounted = false;
    };
  }, []);
  return (
    <View style={styles.container}>
      {simulatedButton ? (
        <CarouselImagesSimu simImages={simulatedImages}></CarouselImagesSimu>
      ) : (
        <CarouselImagesAdmin onActiveItemChange={setActiveImageId}></CarouselImagesAdmin>
      )}
      {currentLocation && (
        <Map
          devicePositions={devicePositions}
          onMapPress={handleMapPress}
          referencePoint={referencePoint}
          posAdmin={currentLocation}
        />
      )}
      <View style={styles.button}>
        <Button title='Definir punto de referencia' onPress={handleDefineReferencePoint} />
        <Button title='Realizar simulación' onPress={formSimulation} />
        {simulatedButton ? (
          <Button
            title='Ver las imagenes modelo'
            onPress={() => setSimulatedButton(false)}
          ></Button>
        ) : (
          <Button
            title='Ver las imagenes de simulación'
            onPress={() => setSimulatedButton(true)}
          ></Button>
        )}
      </View>
      <Modal
        animationType='slide'
        transparent={true}
        visible={isSimulationModalVisible}
        onRequestClose={() => {
          setSimulationModalVisible(false);
        }}
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <Text style={styles.modalText}>Realizar simulación</Text>
            <TextInput
              placeholder='Tiempo de observación en horas'
              placeholderTextColor={'black'}
              style={styles.inputField}
              onChangeText={setObservationTime}
            />
            <TextInput
              placeholder='Tiempo de muestreo en minutos'
              placeholderTextColor={'black'}
              style={styles.inputField}
              onChangeText={setSamplingTime}
            />
            <TextInput
              placeholder='Declinación en grados'
              placeholderTextColor={'black'}
              style={styles.inputField}
              onChangeText={setDeclination}
            />
            <TextInput
              placeholder='Frecuencia en Gigahertz'
              placeholderTextColor={'black'}
              style={styles.inputField}
              onChangeText={setFrequency}
            />
            <TextInput
              placeholder='Escala'
              placeholderTextColor={'black'}
              style={styles.inputField}
              onChangeText={setScale}
            />
            <Picker
              selectedValue={scheme}
              onValueChange={(itemValue, itemIndex) => setScheme(itemValue)}
              style={styles.picker}
              dropdownIconColor={'black'}
            >
              <Picker.Item label='Esquema natural' value='natural' />
              <Picker.Item label='Esquema uniforme' value='uniform' />
              <Picker.Item label='Esquema robusto' value='robust' />
            </Picker>

            {scheme == 'robust' && (
              <TextInput
                placeholder='Valor del esquema robusto, entre -2 y 2'
                style={styles.inputField}
                onChangeText={text => setRobustParam(Number(text))}
                inputMode='numeric'
              />
            )}

            <Text style={{ color: 'black' }}>ID de imagen activa: {activeImageId}</Text>
            <Button title='Cerrar' onPress={() => setSimulationModalVisible(false)} />
            <Button title='Iniciar simulación' onPress={performSimulation}></Button>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  map: {
    width: '100%',
    flex: 0.4,
  },
  marker: {
    backgroundColor: 'red',
    padding: 2,
    borderRadius: 10,
  },
  markerAdmin: {
    backgroundColor: 'blue',
    padding: 2,
    borderRadius: 10,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
  },
  button: {
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    flexDirection: 'row',
    marginBottom: 10,
    width: '100%',
    flexWrap: 'wrap',
  },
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
  modalText: {
    marginBottom: 15,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
    color: 'black',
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
  picker: {
    width: '100%',
    height: 40,
    marginTop: 1,
    marginBottom: 10,
    backgroundColor: 'white', // color de fondo
    borderRadius: 5,
    borderWidth: 5,
    color: 'black',
    borderColor: 'gray',
  },
});
