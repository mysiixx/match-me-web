package ee.joeltek.match_me.user;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.*;


@RequiredArgsConstructor
@RestController
@RequestMapping("/users")
@CrossOrigin //for separate frontend eq. localhost:3000
public class UserController {

}
