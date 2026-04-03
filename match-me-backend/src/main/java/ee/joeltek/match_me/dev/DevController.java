package ee.joeltek.match_me.dev;

import ee.joeltek.match_me.location.UserLocation;
import ee.joeltek.match_me.location.UserLocationRepository;
import ee.joeltek.match_me.location.UserLocationService;
import ee.joeltek.match_me.user.UserEntity;
import ee.joeltek.match_me.user.UserRepository;
import ee.joeltek.match_me.user.UserService;
import lombok.RequiredArgsConstructor;
import org.locationtech.jts.awt.PointShapeFactory;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.context.annotation.Profile;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ResponseBody;

import java.util.Optional;

import static java.lang.Long.parseLong;
import static org.locationtech.jts.geom.Dimension.L;

@RequiredArgsConstructor
@Profile("dev")
@Controller
public class DevController {

    private final UserLocationService userLocationService;
    private final UserLocationRepository userLocationRepository;
    private final UserService userService;
    private final UserRepository userRepository;

    @GetMapping(value = "/seeder", produces = MediaType.TEXT_HTML_VALUE)
    @ResponseBody
    public String simpleDataAdministrationPanel() {


        PrecisionModel precisionModel = new PrecisionModel();
        GeometryFactory geometryFactory = new GeometryFactory(precisionModel, 4326);

        Point tartu = geometryFactory.createPoint(new Coordinate(26.713391, 58.375289));
        Point voru = geometryFactory.createPoint(new Coordinate(27.009216, 57.840565));

        Optional<UserEntity> user1optional = userRepository.findById(parseLong("3", 10));
        Optional<UserEntity> user2optional = userRepository.findById(parseLong("4", 10));

        if (user1optional.isPresent() && user2optional.isPresent()) {
            UserEntity user1 = user1optional.get();
            UserEntity user2 = user2optional.get();
            UserLocation user1Location = new UserLocation(user1);
            UserLocation user2Location = new UserLocation(user2);

            user1Location.setLocation(tartu);
            user2Location.setLocation(voru);

            userLocationRepository.save(user1Location);
            userLocationRepository.save(user2Location);
        }


        userLocationService.isWithinPreferredRadius(parseLong("1", 10), parseLong("2", 10));
        return """
                <html>
                <header><title>Welcome</title></header>
                <body>
                Hello world
                </body>
                </html>""";
    }
}
