var profileData = localStorageService.get("userProfileData");
var idx = -1;
var emailTo = "";
var emailCc = "";
var emailBCc = "";
var sub = "";
var note = "";

lssMvcApp.controllerProvider.register("LssEmailCtrl", ['$scope', '$controller', '$parse', 'commonLssService', function ($scope, $controller, $parse, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Email");
    $scope.Labels = commonLssService.getCurrentLabels();
    //var url = window.location.hash;
    //var Ids = url.substring(url.lastIndexOf('/') + 1);
    var params = commonLssService.getPopupParameters();
    if (params != undefined)
    var _popupIndicator = params.popupIndicator;

    if (_popupIndicator === "POPUP") {
        //$('#layoutHeader').hide(); //Hide the layout header.
        //$('#layoutFooter').hide(); //Hide the layout footer.
        $('#btnClose').hide();
    }

    var searchDirScope = $scope.$new();
    var searchDirController = $controller('SearchDirCtrl', {
        $scope: searchDirScope
    });


    //$scope.cancelMail = function () {
    //    window.top.location.reload();
    //}
    $scope.sendEmail = function () {
        sub = $("#subject").val();
        note = $("#notestext").val();
        emailTo = $("#emailto").val();
        emailCc = $("#emailcc").val();
        emailBCc = $("#emailBcc").val();
        
        var validator = $("#Email").kendoValidator().data("kendoValidator");
  
        if (validator.validate()) {
            if (emailTo !== null && emailTo !== "" || emailCc !== null && emailCc !== "") {
       
                $.ajax({
                    url: sendemailAPI,
                    data: {
                        envId: profileData.EnvId,
                        strTo: emailTo,
                        strFrom: profileData.UserEmail,
                        strCc: emailCc,
                        strBcc: emailBCc,
                        strSubject: sub,
                        strBodyMsg: note
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.MailSentMsg)
                        $("#emailto").val(" ");
                        $("#emailcc").val(" ");
                        $("#emailBcc").val(" ");
                        $("#subject").val(" ");
                        $("#notestext").val(" ");
                        //window.top.location.reload();
                    },
                    error: function (result) {
                        showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.MailErrorMsg)
                    }
                });
            }
        }
    };
    //Send Email - Ajax Call 


    $scope.SearchDirectory = function (company, catCode, boundId, boundLabel, boundEmail) {
        $scope.directoryCompany = company;
        $scope.directoryCategoryCode = catCode;
        $scope.boundId = boundId;
        $scope.boundLabel = boundLabel;
        $scope.boundEmail = boundEmail;

        $scope.directoryWindow.unbind("activate");
        $scope.directoryWindow.refresh({
            url: "Views/Common/SearchDirectory/SearchDirectoryTemplate.htm"
        });

        $scope.directoryWindow.title($scope.Labels.DirectorySearchScreenTitle);
        $scope.directoryWindow.bind("activate", $scope.OpenDirectorySearch);

        $scope.directoryWindow.open().center();
    }

    $scope.OpenDirectorySearch = function () {
        searchDirScope.Open(true, $scope.directoryCategoryCode !== '');
    }

    searchDirScope.$on('employee-assigned', function (event, employeeObj) {
        console.log("eventa");
        var mappedId = $parse($scope.boundId);
        var mappedLabel = $parse($scope.boundLabel);
        var mappedEmail = $parse($scope.boundEmail);

        if ($scope.boundId !== '')
            mappedId.assign($scope, employeeObj.employeeId);

        if ($scope.boundLabel !== '')
            mappedLabel.assign($scope, employeeObj.employeeName);

        if ($scope.boundEmail !== '')
            mappedEmail.assign($scope, employeeObj.emailId);

        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
       }
        $scope.directoryWindow.close();
    });

}]); //End of Notes controller
