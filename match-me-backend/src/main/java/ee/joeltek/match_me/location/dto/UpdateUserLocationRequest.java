package ee.joeltek.match_me.location.dto;

import ee.joeltek.match_me.location.LocationSource;
import lombok.Data;

@Data
public class UpdateUserLocationRequest {
    private double longitude;
    private double latitude;
    private int preferredRadiusMeters;
    private LocationSource source;

    public UpdateUserLocationRequest(double longitude, double latitude, int preferredRadiusMeters, LocationSource source){
        this.longitude = longitude;
        this.latitude = latitude;
        this.preferredRadiusMeters = preferredRadiusMeters;
        this.source = source;
    }
}
