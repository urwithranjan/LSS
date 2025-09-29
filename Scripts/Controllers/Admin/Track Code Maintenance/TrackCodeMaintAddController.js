lssMvcApp.controllerProvider.register("TrackCodeMaintenanceAddCtrl", ['$scope', 'commonLssService', '$timeout', '$http', '$route', function ($scope, commonLssService, $timeout, $http, $route) {
    updateTokens();
   
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;

    $scope.Action = commonLssService.getLetterFormatState().obj.Action;
    $scope.AddTrackCode = commonLssService.getLetterFormatState().obj.AddTrackCode;
    $scope.ShowParentTrackCode = commonLssService.getLetterFormatState().obj.ShowParentTrackCode;
    $scope.AddParentTrackCodeDesc = commonLssService.getLetterFormatState().obj.AddParentTrackCodeDesc;
    $scope.AddTrackCodeDesc = commonLssService.getLetterFormatState().obj.AddTrackCodeDesc;
    $scope.AddStatus = commonLssService.getLetterFormatState().obj.AddStatus;


    // Populate and Set status Dropdown
    var StatusDataAdd = [
   { StatusTxt: 'Active', StatusVal: 'A' },
   { StatusTxt: 'Inactive', StatusVal: 'I' }];

    $("#ddlStatusAdd").kendoDropDownList({
        autoWidth: false,
        dataSource: StatusDataAdd,
        dataTextField: "StatusTxt",
        dataValueField: "StatusVal",

    });

    var TrackCodeStatus = $("#ddlStatusAdd").data("kendoDropDownList");
    TrackCodeStatus.value($scope.AddStatus);

    // Populate and display the Child track code gridsgrid in case of editing existing Track code
    // if ($scope.Action == 'Edit'){
    if ($scope.ShowParentTrackCode == false) {
        $scope.AffctdTrackCode = $("#ChildTrackCodeGrid").data("kendoGrid") != "" ? true : false;
        $scope.ChildTrackCodeGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Track Code Grid Export', 'ChildTrackCodeGrid'));

        //Set Datasource for the Grid 
        $scope.LoadChildTrackCodeGrid = new kendo.data.DataSource({
            type: "json",
            transport: {
                parameterMap: function (options, operation) {
                    if (operation !== "read" && options.models) {
                        return {
                            models: kendo.stringify(options.models)
                        };
                    }
                },

                read: function (options) {
                    $.ajax({
                        url: GetChildrenTrackCodesAPI,
                        dataType: "json",
                        data: {
                            iEnvId: Env,
                            TrackCode: $scope.AddTrackCode,
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            angular.forEach(result, function (value, key) {
                                if (value.Status == 'A')
                                    value.Status = 'Active';
                                else
                                    value.Status = 'Inactive';
                            });
                            options.success(result);

                        },
                        error: function (result) {

                        }
                    });
                },

            },
            pageSize: $scope.ChildTrackCodeGridOptions.pageable.pageSize,
           

        });

        // Set Grid Column properties
        $scope.ChildTrackCodeGridOptions.columns = [

                                         //{ field: "DocumentationID", title: $scope.Labels.LabelDocumentationID, hidden: true, menu: false },
                                         { field: "TrackID", title: "TrackID", hidden: true, menu: false },
                                         { field: "TrackCode", title: $scope.Labels.LabelTrackCode, },
                                         { field: "TrackCodeDesc", title: $scope.Labels.LabelDescription, },
                                         { field: "Status", title: $scope.Labels.LabelStatus, },

        ];


        // Set Grid Properties
        $scope.ChildTrackCodeGridOptions.dataSource = $scope.LoadChildTrackCodeGrid;

        //$scope.ChildTrackCodeGridOptions.toolbar = [{ name: "create", text: "Add New" }];
        $scope.ChildTrackCodeGridOptions.autoBind = true;
        $scope.ChildTrackCodeGridOptions.editable = false;

    }
    SetFocus('txtDescAdd', 1000, 1);
    // Save Track Code
    $scope.Save = function () {

        if (validations()){

            if ($scope.Action == 'Edit') {
                $.ajax({
                    url: UpdateTrackCodeAPI,
                    data: {
                        iEnvID: Env,
                        TrackCode: $scope.AddTrackCode,
                        TrackCodeDesc: $scope.AddTrackCodeDesc,
                        Status: $("#ddlStatusAdd").data("kendoDropDownList").value(),
                        EmpID: EmployeeId,
                    },
                    success: function (result) {
                        showLssNotification('', $scope.Labels.SaveSuccessMessage, 'success');
                        //bootbox.dialog({ message: $scope.Labels.SaveSuccessMessage, title: $scope.Labels.LabelSuccess });
                        $scope.RefreshGrid();

                    },
                    error: function (result) {
                        result;
                    }
                });

            }
            else {

                $.ajax({
                    url: AddTrackCodeAPI,
                    data: {
                        iEnvID: Env,
                        TrackCodeDesc: $scope.AddTrackCodeDesc,
                        Status: $("#ddlStatusAdd").data("kendoDropDownList").value(),
                        EmpID: EmployeeId,
                    },
                    success: function (result) {
                        showLssNotification('', $scope.Labels.SaveSuccessMessage, 'success');
                        //bootbox.dialog({ message: $scope.Labels.SaveSuccessMessage, title: $scope.Labels.LabelSuccess });
                        $scope.AddTrackCode = result;
                        $('input[id="txtCodeAdd"]').val(result);

                    },
                    error: function (result) {
                        result;
                    }
                });

            }
        }
    };


    // Return to View Para Page
    $scope.ReturnToHome = function () {
        $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
        var grid = $("#TrackCodeGrid").data("kendoGrid");
        grid.dataSource.read();
        
    };

    // Refresh the grid on Addition/ deletion of any record
    $scope.RefreshGrid = function () {
        var grid = $("#ChildTrackCodeGrid").data("kendoGrid");
        grid.dataSource.read();
    }

    // Check for blank space/Duplicate values for column values
    function validations() {
        var returnValue = true;

        var strMessage = $scope.Labels.BlankFieldMessage + "<br/>";

        if ($('input[id="txtDescAdd"]').val().trim() === "") {
            strMessage = strMessage + " " + "\u2022 " + $scope.Labels.DescBlankMessage + "<br/>"
            bootbox.alert({
                message: strMessage, title: $scope.Labels.LabelAlert
            });
            returnValue = false;
        }

        return returnValue;
    }
    $scope.adjustGridWidth = function () {
        var grid = $("#ChildTrackCodeGrid").data("kendoGrid");

        if (grid.options.scrollable) {
            grid.thead.closest("table").css({ "min-width": '100%' });
        }
        grid.tbody.closest("table").css({ "min-width": '100%' });
    };
    $scope.closeFilter = function () {
        $("#wrapper").addClass("toggled");
        $scope.adjustGridWidth();
    }

    $scope.toggleFilter = function () {
        $("#wrapper").toggleClass("toggled");
        $scope.adjustGridWidth();
    }

}]);
