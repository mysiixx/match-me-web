package ee.joeltek.match_me.location.dto;

import ee.joeltek.match_me.location.LocationSource;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateUserLocationRequest {

    private Double latitude;
    private Double longitude;
    private Integer preferredRadiusMeters;
    private LocationSource source;

}