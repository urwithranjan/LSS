var profileData = localStorageService.get("userProfileData");

lssMvcApp.controllerProvider.register("GCalCtrl", ['$scope', '$compile', 'commonLssService', function ($scope, $compile, commonLssService) {
    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels) {    
        var preventAction = false;      
       $scope.selDate = new Date();
       // $("#calendar").kendoCalendar();
        $scope.Labels = commonLssService.getCurrentLabels();
         LoadMattersGrid();



         $scope.DateVal = new Date();

        function LoadMattersGrid() {
            $.ajax({
                url: getMatterEventsByAllAPI,
                cache: false,
                data: {
                    envId: profileData.EnvId,
                   
                },
                dataType: "json",
                success: function (result) {
                 
                    $scope.$apply(function () {
                        var dates = [];
                        for (var i = 0; i < result.length; i++) {
                            var d = new Date(result[i]["due_dt"]);
                            var toDate = new Date();
                            if (toDate.getFullYear() == d.getFullYear() &&
                                toDate.getMonth() == d.getMonth() &&
                                toDate.getDate() == d.getDate()) { }
                            else dates.push(result[i]["due_dt"]);
                        }

                        $("#calendar").empty();
                        $("#calendar").kendoCalendar({
                            change: onChange,
                          
                            value: new Date($scope.selDate.getFullYear(), $scope.selDate.getMonth(), $scope.selDate.getDate()),
                            dates: dates,

                            month: {
                                // template for dates in month view
                                content: '# if (isInArray(data.date, data.dates)) { #' +
                                                '<i class="mdi mdi-calendar-text mdi-8px"></i>#= data.value #' +
                                             '# } else if (isInArray(data.date, [new Date])) { #' +
                                                '<i class="mdi mdi-calendar-text mdi-8px"></i>#= data.value #' +
                                             '# } else { #' +
                                             '#= data.value #' +
                                             '# } #'
                            },
                            footer: "Today - #=kendo.toString(data, 'd') #"
                        });
                    });
                },
                error: function (result) {
                }
            });
        };

      



        $scope.calGridDataSource = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getCalEventsByMatterByDateGlobalAPI,
                        cache: false,
                        dataType: "json",
                        data: {
                            iEnvId: profileData.EnvId,                     
                            calDate: kendo.toString($scope.selDate, "MM/dd/yyyy")
                        },
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {
                        }
                    });
                    LoadMattersGrid();
                },
               
               
            },
            pageSize: 10,
            schema: {
                model: {
                    id: "EventId",
                    fields: {
                        MatterId: { editable: false, nullable: true,  },
                        MatterName: { editable: false, nullable: true },
                        Author: { editable: false, nullable: true },
                        EventDesc: { editable: false, nullable: true },
                    }
                }
            },
      
            requestStart: function (e) { //prevent grid navigation
                if (preventAction) {
                    e.preventDefault();
                }
            }
        })
        $scope.gridCalEventsOptions = jQuery.extend({}, commonLssService.lssGridConfig('Calendar Events Grid Export', 'gridCalEvents'));
        $scope.gridCalEventsOptions.dataSource = $scope.calGridDataSource;
        $scope.gridCalEventsOptions.height = 192;
        $scope.gridCalEventsOptions.autoBind = true;
       
        
            $scope.gridCalEventsOptions.columns = [
                {
                    field: "MatterId", title: $scope.Labels.MatterId,  
                    minResizableWidth: 100,
                    attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
                   
                },
                {
                    field: "MatterName", title: $scope.Labels.MatterName, 
                    minResizableWidth: 200
                },
                {
                    field: "Author", title: $scope.Labels.Author, 
                    minResizableWidth: 150
                },
                {
                    field: "EventDesc", title: $scope.Labels.Description,
                    minResizableWidth: 300,
                    attributes: { style: "word-wrap: break-word" }
                }
            ];

        


        

        function onChange() {
       
            var value = this.value();
            $scope.selDate = new Date(value.getFullYear(), value.getMonth(), value.getDate());
            $scope.calGridDataSource.read();
        }

      


    });

}]);


function isInArray(date, dates) {

    for (var idx = 0, length = dates.length; idx < length; idx++) {
        var d = new Date(dates[idx]);
        if (date.getFullYear() == d.getFullYear() &&
            date.getMonth() == d.getMonth() &&
            date.getDate() == d.getDate()) {
            return true;
        }
    }
    return false;
}