lssMvcApp.controllerProvider.register("NewTrackCodeCtrl", ['$scope', '$controller', '$parse', '$http', 'commonLssService', '$filter', function ($scope, $controller, $parse, $http, commonLssService, $filter) {
    updateTokens();

    commonLssService.setTitle("New Track Code");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmNewTrackCode) != 'undefined')
            confirmLeavePage(event, $scope.frmNewTrackCode.$dirty, commonLssService.getTarget())
    });

    var params = commonLssService.getPopupParameters();
    if (params != undefined) {
        var trackId = params.trackcode;
        var trackCd = params.trackcodeCd;
        if (params.trackcodeCd != 0)
            trackCd = params.trackcodeCd.replace(/[~]/g, '.');
        var matterId = params.MatterId;
        var _currentInvoiceId = params.InvoiceId;
    }

    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    localStorageService.add("EditedTrackId", 0);
    var description = localStorageService.get("TrackDesc");
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.RequiredFields = GetScreenRequiredFieldsLabels("TrackCode");
    $.ajax({
        url: getGlobalTrackCodeAPI,
        data: {
            envId: Env,
        },

        dataType: "json",
        async: false,
        success: function (result) {
            result.unshift({ "TrackId": 0, "GlobalTrackCD": "Select One" });
            $scope.globalTrackCode = result;
        }
    });

    $scope.disableGlobal = true;
    if (trackId === "0" || trackId === 0) {
        $("#editTrackCd").hide();
        $("#addTrackCd").show();
        $("#trackDescription")[0].value = " ";
        $scope.editTrackCd = trackCd;
        $scope.editTrackId = trackId;
        $scope.disableGlobal = false;
        $("#chkMatter").prop("disabled", false);
    }
    else {
        $("#editTrackCd").show();
        $("#addTrackCd").hide();
        $scope.editTrackCd = trackCd;
        $scope.editTrackId = trackId;
        $scope.editDescription = description;
        $.trim($scope.editDescription);
        $("#trackDescription")[0].value = $scope.editDescription;
        var arr = trackCd.split('.');
        $scope.trackcidlist = $filter('filter')($scope.globalTrackCode, { 'TrackCd': arr[0] });
        $scope.disableGlobal = true;
        $("#chkMatter").prop("disabled", true);
        $("#chkMatter").prop("checked", true);
    }

    $scope.GlobalComboBoxDataBound = function () {
        if ($scope.disableGlobal) {
            var combobox = $("#Global").data("kendoComboBox");
            combobox.select(function (dataItem) {
                return dataItem.TrackId == $scope.trackcidlist[0].TrackId;
            });
        }
    }

    //Event will be fired for cancel button
    $("#CancelNewTrackCode").click(function ($event) {
        $($event.currentTarget).closest("[data-role=window]").data("kendoWindow").close();
    });


    //Event will be fired on click of OK button of ADD/Edit Track Code PopUp
    $("#SaveNewTrackCode").click(function ($event) {
        var NewTrackCodeDesc = $("#trackDescription")[0].value;

        var dropDownData = $("#Global").data("kendoComboBox");
        $scope.selectedtrackCode = dropDownData.value();

        var message = "";

        if ($("#trackDescription")[0].value == " " || $("#trackDescription")[0].value == "") {
            message = message + "" + $scope.Labels.TrackCodeDescMsg + '<br />'

        }

        if (!$('#chkMatter').is(":checked")) {
            message = message + "" + $scope.Labels.TrackCodeLevelMsg + '<br />'
        }

        if ($scope.selectedtrackCode == 0 && ($("#addTrackCd").is(":visible"))) {
            message = message + "" + $scope.Labels.TrackCodeGlobal
        }

        if ($("#trackDescription")[0].value == " " || $("#trackDescription")[0].value == "" || (!$('#chkMatter').is(":checked")) || ($scope.selectedtrackCode == 0 && ($("#addTrackCd").is(":visible")))) {
            bootbox.alert({ message: message, title: $scope.Labels.NTRCD_LegalSolutionsSuite })
        }

        else {
            if (matterId == 0 && localStorageService.get("TrackmatterId") != null)
                matterId = localStorageService.get("TrackmatterId");

            if (localStorageService.get("TrackInvoiceId") != null)
                _currentInvoiceId = localStorageService.get("TrackInvoiceId");
            if ($("#addTrackCd").is(":visible")) {
                $.ajax({
                    url: insertGlobalTrackCodeAPI,
                    data: {
                        envId: Env,
                        parentTrackID: $scope.selectedtrackCode,
                        trackCaseLevel: false,
                        trackMatterLevel: true,
                        trackCodeDesc: NewTrackCodeDesc,
                        matterID: matterId,
                        lastUpdatedBy: EmployeeId,
                        invoiceId: _currentInvoiceId
                    },
                    async: false,
                    success: function (result) {
                        if (typeof result.Table !== 'undefined') {
                            result = JSON.parse(angular.toJson(result.Table));
                        }
                        $scope.editTrackId = result[0]["TRACK_ID"];
                        localStorageService.add("NewTrackCodeInfo", result);
                        localStorageService.add("EditedTrackId", $scope.editTrackId);
                        localStorageService.add("TrackInvoiceId", _currentInvoiceId);

                    },
                    error: function (result) {
                    }
                });

                //window.parent.$("#dialogNewTrackCode").data("kendoWindow").close();

                setTimeout(function () {
                    $($event.currentTarget).closest("[data-role=window]").data("kendoWindow").close();
                }, 2000);
            }

            else {
                $.ajax({
                    url: updateGlobalTrackCodeAPI,
                    data: {
                        envId: Env,
                        trackCd: $scope.editTrackCd,
                        trackCodeDesc: NewTrackCodeDesc,
                        lastUpdatedBy: EmployeeId
                    },
                    async: false,
                    success: function (result) {

                    },
                    error: function (result) {

                    }
                });
                //window.parent.$("#dialogNewTrackCode").data("kendoWindow").close();
                $($event.currentTarget).closest("[data-role=window]").data("kendoWindow").close();
            }

        }

    });


}]);