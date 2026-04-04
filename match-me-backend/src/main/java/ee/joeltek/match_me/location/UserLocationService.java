package ee.joeltek.match_me.location;

import ee.joeltek.match_me.location.dto.UpdateUserLocationRequest;
import ee.joeltek.match_me.location.dto.UserLocationResponse;
import ee.joeltek.match_me.user.UserEntity;
import ee.joeltek.match_me.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

@RequiredArgsConstructor
@Service
public class UserLocationService {
    private final UserLocationRepository userLocationRepository;
    private final UserRepository userRepository;

    public UserLocationResponse updateUserLocation(Long userId, UpdateUserLocationRequest request) {

        UserEntity user = userRepository.findById(userId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        PrecisionModel precisionModel = new PrecisionModel();
        GeometryFactory geometryFactory = new GeometryFactory(precisionModel, 4326);

        Point locationToSave = geometryFactory.createPoint(new Coordinate(request.getLongitude(), request.getLatitude()));
        Optional<UserLocation> userLocationOptional = userLocationRepository.findById(userId);
        UserLocation userLocation = userLocationOptional.orElseGet(() -> new UserLocation(user));

        userLocation.setLocation(locationToSave);
        userLocation.setSource(request.getSource());
        userLocation.setPreferredRadiusMeters(request.getPreferredRadiusMeters());
        UserLocation updatedLocation =  userLocationRepository.save(userLocation);

        return mapToUserLocationResponseDto(updatedLocation);
    }

    /*
    public boolean isWithinPreferredRadius(Long requesterId, Long targetId) {
        return true;
    }
    */

    private UserLocationResponse mapToUserLocationResponseDto (UserLocation userLocation) {
        UserLocationResponse response = new UserLocationResponse();
        response.setUserId(userLocation.getUserId());
        response.setLongitude(userLocation.getLocation().getX());
        response.setLatitude(userLocation.getLocation().getY());
        response.setPreferredRadiusMeters(userLocation.getPreferredRadiusMeters());
        response.setSource(userLocation.getSource());
        response.setUpdatedAt(userLocation.getUpdatedAt());
        return response;
    }
}
